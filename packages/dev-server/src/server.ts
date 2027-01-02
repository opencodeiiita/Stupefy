import fs from "node:fs";
import { realpath, stat } from "node:fs/promises";
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";

/**
 * Configuration options for {@link createDevServer}.
 */
export interface DevServerOptions {
  /** Path to the directory containing generated static files to serve. */
  outputDir: string;
  /** Hostname or IP address to bind the server to. Defaults to `"127.0.0.1"`. */
  host?: string;
  /** Port number to listen on. Pass `0` to bind to an ephemeral port. Defaults to `3000`. */
  port?: number;
}

/**
 * Local static HTTP development server instance returned by {@link createDevServer}.
 */
export interface DevServer {
  /**
   * Validates `outputDir` and starts listening for HTTP requests.
   * Concurrent calls while startup is in progress share the same startup promise.
   */
  start: () => Promise<void>;
  /**
   * Gracefully shuts down the HTTP server and closes active connections.
   * Safe to call multiple times or while {@link start} is still in progress.
   */
  stop: () => Promise<void>;
  /** Alias for {@link stop}. */
  close: () => Promise<void>;
  /** Bound host address. */
  readonly host: string;
  /** Bound port number (reflects the assigned OS port after `start()` when `port: 0` is used). */
  readonly port: number;
  /** Base HTTP URL of the server (e.g. `http://127.0.0.1:3000`). */
  readonly url: string;
}

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};
/**
 * Checks whether a target path is contained within the root directory.
 *
 * @param rootDir - The canonical root directory.
 * @param targetPath - The path to check.
 * @returns `true` if the target is inside the root directory.
 */
function isInsideRoot(rootDir: string, targetPath: string): boolean {
  const relative = path.relative(rootDir, targetPath);
  return (
    relative === "" ||
    (relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative))
  );
}

function getMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] ?? "application/octet-stream";
}

function sendText(
  res: ServerResponse,
  statusCode: number,
  message: string,
  method: string | undefined,
  extraHeaders?: Record<string, string>,
): void {
  const body = Buffer.from(message, "utf8");
  res.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": String(body.length),
    ...extraHeaders,
  });
  if (method === "HEAD") {
    res.end();
    return;
  }
  res.end(body);
}

async function sendFile(
  res: ServerResponse,
  filePath: string,
  statusCode: number,
  method: string | undefined,
): Promise<void> {
  const fileStat = await stat(filePath);
  res.writeHead(statusCode, {
    "Content-Type": getMimeType(filePath),
    "Content-Length": String(fileStat.size),
  });

  if (method === "HEAD") {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on("error", () => {
    if (!res.headersSent) {
      sendText(res, 500, "Internal Server Error", method);
    } else {
      res.destroy();
    }
  });
  stream.pipe(res);
}

async function sendNotFound(
  res: ServerResponse,
  rootReal: string,
  method: string | undefined,
): Promise<void> {
  const notFoundPath = path.join(rootReal, "404.html");
  try {
    const fileReal = await realpath(notFoundPath);
    if (isInsideRoot(rootReal, fileReal)) {
      const fileStat = await stat(fileReal);
      if (fileStat.isFile()) {
        await sendFile(res, fileReal, 404, method);
        return;
      }
    }
  } catch {
    // No custom 404.html present; fall back to plain text.
  }

  sendText(res, 404, "404 Not Found", method);
}

/**
 * Creates a descriptive error for HTTP server startup failures.
 *
 * @param err - The original Node.js startup error.
 * @param host - The hostname or IP address the server attempted to bind to.
 * @param port - The requested port number.
 * @returns An error with a descriptive message and the original error as its cause.
 */
function formatStartupError(err: NodeJS.ErrnoException, host: string, port: number): Error {
  if (err.code === "EADDRINUSE") {
    return new Error(`Port ${port} on ${host} is already in use (EADDRINUSE).`, { cause: err });
  }
  if (err.code === "EACCES") {
    return new Error(`Permission denied while binding to ${host}:${port} (EACCES).`, {
      cause: err,
    });
  }
  return new Error(`Failed to start dev server at ${host}:${port}: ${err.message}`, { cause: err });
}

function closeHttpServer(httpServer: http.Server): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    httpServer.close((err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
    httpServer.closeAllConnections();
  });
}

/**
 * Creates a local static HTTP development server backed by Node's built-in `node:http`.
 *
 * Serves static assets from `options.outputDir` for `GET` and `HEAD` requests, resolves
 * directory requests to `index.html`, serves `404.html` when available, and guards against
 * lexical and symlink path traversal outside `outputDir`.
 *
 * @param options - Server configuration including `outputDir`, optional `host`, and optional `port`.
 * @returns A {@link DevServer} controller with `start()`, `stop()` / `close()`, and bound address metadata.
 */
export function createDevServer(options: DevServerOptions): DevServer {
  const host = options.host ?? "127.0.0.1";
  const requestedPort = options.port ?? 3000;
  let boundPort = requestedPort;
  let rootReal = "";
  let server: http.Server | null = null;
  let startPromise: Promise<void> | null = null;
  let stopRequested = false;

  const handleRequest = async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    const method = req.method?.toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
      sendText(res, 405, "Method Not Allowed", method, {
        Allow: "GET, HEAD",
      });
      return;
    }

    // Inspect the raw pathname before URL normalization collapses dot segments.
    const rawUrl = req.url ?? "/";
    const rawPathname = rawUrl.split(/[?#]/, 1)[0] ?? "/";

    let decodedPathname: string;
    try {
      decodedPathname = decodeURIComponent(rawPathname);
    } catch {
      sendText(res, 400, "Bad Request: malformed URL encoding", method);
      return;
    }

    if (decodedPathname.includes("\0") || !decodedPathname.startsWith("/")) {
      sendText(res, 400, "Bad Request", method);
      return;
    }

    // Lexical traversal guard (blocks ../, %2e%2e, and sibling prefix tricks).
    const candidatePath = path.resolve(rootReal, `.${decodedPathname}`);
    if (!isInsideRoot(rootReal, candidatePath)) {
      sendText(res, 403, "Forbidden", method);
      return;
    }

    let targetPath = candidatePath;
    try {
      const targetStat = await stat(targetPath);
      if (targetStat.isDirectory()) {
        targetPath = path.join(targetPath, "index.html");
        const indexStat = await stat(targetPath);
        if (!indexStat.isFile()) {
          await sendNotFound(res, rootReal, method);
          return;
        }
      } else if (!targetStat.isFile()) {
        await sendNotFound(res, rootReal, method);
        return;
      }
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code === "ENOENT" || code === "ENOTDIR") {
        await sendNotFound(res, rootReal, method);
        return;
      }
      sendText(res, 500, "Internal Server Error", method);
      return;
    }

    // Realpath traversal guard (blocks symlinks escaping outputDir).
    let resolvedReal: string;
    try {
      resolvedReal = await realpath(targetPath);
    } catch {
      await sendNotFound(res, rootReal, method);
      return;
    }

    if (!isInsideRoot(rootReal, resolvedReal)) {
      sendText(res, 403, "Forbidden", method);
      return;
    }

    await sendFile(res, resolvedReal, 200, method);
  };

  const start = (): Promise<void> => {
    if (server !== null) {
      return Promise.resolve();
    }
    if (startPromise !== null) {
      return startPromise;
    }

    stopRequested = false;

    const promise = (async (): Promise<void> => {
      const resolvedOutputDir = path.resolve(options.outputDir);
      let dirStat: fs.Stats;
      try {
        dirStat = await stat(resolvedOutputDir);
      } catch (err) {
        throw new Error(
          `Output directory does not exist or cannot be accessed: ${resolvedOutputDir}`,
          { cause: err },
        );
      }

      if (!dirStat.isDirectory()) {
        throw new Error(`Output path is not a directory: ${resolvedOutputDir}`);
      }

      rootReal = await realpath(resolvedOutputDir);

      if (stopRequested) {
        return;
      }

      const httpServer = http.createServer((req, res) => {
        void handleRequest(req, res).catch(() => {
          if (!res.headersSent) {
            sendText(res, 500, "Internal Server Error", req.method?.toUpperCase());
          } else if (!res.destroyed) {
            res.destroy();
          }
        });
      });

      await new Promise<void>((resolve, reject) => {
        const onError = (err: NodeJS.ErrnoException): void => {
          httpServer.removeListener("listening", onListening);
          httpServer.close(() => {});
          httpServer.closeAllConnections();
          reject(formatStartupError(err, host, requestedPort));
        };

        const onListening = (): void => {
          httpServer.removeListener("error", onError);
          const address = httpServer.address() as AddressInfo | null;
          if (address !== null && typeof address === "object") {
            boundPort = address.port;
          }
          server = httpServer;
          resolve();
        };

        httpServer.once("error", onError);
        httpServer.once("listening", onListening);
        httpServer.listen(requestedPort, host);
      });

      if (stopRequested && server !== null) {
        const activeServer = server;
        server = null;
        await closeHttpServer(activeServer);
      }
    })().finally(() => {
      if (startPromise === promise) {
        startPromise = null;
      }
    });

    startPromise = promise;
    return promise;
  };

  const stop = async (): Promise<void> => {
    stopRequested = true;

    if (startPromise !== null) {
      try {
        await startPromise;
      } catch {
        // Startup failed; nothing to close.
      }
    }

    const activeServer = server;
    if (activeServer === null) {
      return;
    }
    server = null;

    await closeHttpServer(activeServer);
  };

  return {
    start,
    stop,
    close: stop,
    get host(): string {
      return host;
    },
    get port(): number {
      return boundPort;
    },
    get url(): string {
      return `http://${host}:${boundPort}`;
    },
  };
}

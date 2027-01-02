import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createDevServer, type DevServer } from "../src/server.js";

interface RawResponse {
  statusCode: number;
  headers: http.IncomingHttpHeaders;
  body: string;
}

/**
 * Sends a raw HTTP GET request without client-side URL normalization
 * (unlike `fetch`, which collapses `../` before the request leaves the client).
 */
function rawGet(host: string, port: number, rawPath: string): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host,
        port,
        path: rawPath,
        method: "GET",
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            statusCode: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      },
    );

    req.on("error", reject);
    req.end();
  });
}

describe("createDevServer", () => {
  let tempParentDir: string;
  let outputDir: string;
  const activeServers: DevServer[] = [];

  const trackServer = (server: DevServer): DevServer => {
    activeServers.push(server);
    return server;
  };

  beforeEach(async () => {
    tempParentDir = await mkdtemp(path.join(os.tmpdir(), "stupefy-dev-server-"));
    outputDir = path.join(tempParentDir, "dist");
    await mkdir(outputDir, { recursive: true });
  });

  afterEach(async () => {
    while (activeServers.length > 0) {
      const server = activeServers.pop();
      if (server) {
        await server.stop();
      }
    }
    await rm(tempParentDir, { recursive: true, force: true });
  });

  describe("lifecycle and configuration", () => {
    it("binds to an ephemeral port when port is 0 and exposes host, port, and url", async () => {
      const server = trackServer(createDevServer({ outputDir, host: "127.0.0.1", port: 0 }));

      await server.start();

      expect(server.host).toBe("127.0.0.1");
      expect(server.port).toBeGreaterThan(0);
      expect(server.url).toBe(`http://127.0.0.1:${server.port}`);
    });

    it("throws a clear error if outputDir does not exist", async () => {
      const missingDir = path.join(tempParentDir, "does-not-exist");
      const server = trackServer(createDevServer({ outputDir: missingDir, port: 0 }));

      await expect(server.start()).rejects.toThrow(/does not exist|cannot be accessed/i);
    });

    it("throws a clear error if outputDir is a file instead of a directory", async () => {
      const filePath = path.join(tempParentDir, "not-a-dir.txt");
      await writeFile(filePath, "hello", "utf8");

      const server = trackServer(createDevServer({ outputDir: filePath, port: 0 }));

      await expect(server.start()).rejects.toThrow(/not a directory/i);
    });

    it("rejects start() with a readable error and cause on EADDRINUSE", async () => {
      const firstServer = trackServer(createDevServer({ outputDir, host: "127.0.0.1", port: 0 }));
      await firstServer.start();

      const conflictingServer = trackServer(
        createDevServer({
          outputDir,
          host: "127.0.0.1",
          port: firstServer.port,
        }),
      );

      let caughtError: unknown;
      try {
        await conflictingServer.start();
      } catch (err) {
        caughtError = err;
      }

      expect(caughtError).toBeInstanceOf(Error);
      const error = caughtError as Error & { cause?: NodeJS.ErrnoException };
      expect(error.message).toContain("127.0.0.1");
      expect(error.message).toContain(String(firstServer.port));
      expect(error.message).toMatch(/EADDRINUSE|already in use/i);
      expect(error.cause?.code).toBe("EADDRINUSE");
    });
  });

  describe("static files, MIME types, and directory resolution", () => {
    it("serves HTML, CSS, JS, image assets, and unknown extensions with accurate MIME types", async () => {
      await writeFile(path.join(outputDir, "index.html"), "<h1>Home</h1>", "utf8");
      await writeFile(path.join(outputDir, "styles.css"), "body { color: red; }", "utf8");
      await writeFile(path.join(outputDir, "app.js"), 'console.log("hi");', "utf8");
      await writeFile(path.join(outputDir, "logo.png"), Buffer.from([0x89, 0x50, 0x4e, 0x47]));
      await writeFile(path.join(outputDir, "icon.svg"), "<svg></svg>", "utf8");
      await writeFile(path.join(outputDir, "data.bin"), Buffer.from([0x00, 0x01, 0x02]));

      const server = trackServer(createDevServer({ outputDir, port: 0 }));
      await server.start();

      const htmlRes = await fetch(`${server.url}/index.html`);
      expect(htmlRes.status).toBe(200);
      expect(htmlRes.headers.get("content-type")).toBe("text/html; charset=utf-8");
      expect(await htmlRes.text()).toBe("<h1>Home</h1>");

      const cssRes = await fetch(`${server.url}/styles.css`);
      expect(cssRes.status).toBe(200);
      expect(cssRes.headers.get("content-type")).toBe("text/css; charset=utf-8");

      const jsRes = await fetch(`${server.url}/app.js`);
      expect(jsRes.status).toBe(200);
      expect(jsRes.headers.get("content-type")).toBe("text/javascript; charset=utf-8");

      const pngRes = await fetch(`${server.url}/logo.png`);
      expect(pngRes.status).toBe(200);
      expect(pngRes.headers.get("content-type")).toBe("image/png");

      const svgRes = await fetch(`${server.url}/icon.svg`);
      expect(svgRes.status).toBe(200);
      expect(svgRes.headers.get("content-type")).toBe("image/svg+xml");

      const binRes = await fetch(`${server.url}/data.bin`);
      expect(binRes.status).toBe(200);
      expect(binRes.headers.get("content-type")).toBe("application/octet-stream");
    });

    it("resolves /, /subpath/, and /subpath to index.html and ignores query strings", async () => {
      await writeFile(path.join(outputDir, "index.html"), "<h1>Root</h1>", "utf8");
      await mkdir(path.join(outputDir, "about"), { recursive: true });
      await writeFile(path.join(outputDir, "about", "index.html"), "<h1>About</h1>", "utf8");

      const server = trackServer(createDevServer({ outputDir, port: 0 }));
      await server.start();

      const rootRes = await fetch(`${server.url}/`);
      expect(rootRes.status).toBe(200);
      expect(await rootRes.text()).toBe("<h1>Root</h1>");

      const trailingSlashRes = await fetch(`${server.url}/about/`);
      expect(trailingSlashRes.status).toBe(200);
      expect(await trailingSlashRes.text()).toBe("<h1>About</h1>");

      const noTrailingSlashRes = await fetch(`${server.url}/about?ref=nav`);
      expect(noTrailingSlashRes.status).toBe(200);
      expect(await noTrailingSlashRes.text()).toBe("<h1>About</h1>");
    });

    it("supports HEAD requests without a body and returns 405 for unsupported methods", async () => {
      await writeFile(path.join(outputDir, "index.html"), "<h1>Head Test</h1>", "utf8");

      const server = trackServer(createDevServer({ outputDir, port: 0 }));
      await server.start();

      const headRes = await fetch(`${server.url}/`, { method: "HEAD" });
      expect(headRes.status).toBe(200);
      expect(headRes.headers.get("content-type")).toBe("text/html; charset=utf-8");
      expect(await headRes.text()).toBe("");

      const postRes = await fetch(`${server.url}/`, { method: "POST" });
      expect(postRes.status).toBe(405);
      expect(postRes.headers.get("allow")).toBe("GET, HEAD");
    });
  });

  describe("404 handling", () => {
    it("returns a readable 404 Not Found response when 404.html does not exist", async () => {
      const server = trackServer(createDevServer({ outputDir, port: 0 }));
      await server.start();

      const res = await fetch(`${server.url}/missing-page`);
      expect(res.status).toBe(404);
      expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8");
      expect(await res.text()).toContain("404");
    });

    it("serves custom 404.html with status 404 when present in outputDir", async () => {
      await writeFile(path.join(outputDir, "404.html"), "<h1>Custom Not Found</h1>", "utf8");

      const server = trackServer(createDevServer({ outputDir, port: 0 }));
      await server.start();

      const res = await fetch(`${server.url}/does-not-exist`);
      expect(res.status).toBe(404);
      expect(res.headers.get("content-type")).toBe("text/html; charset=utf-8");
      expect(await res.text()).toBe("<h1>Custom Not Found</h1>");
    });
  });

  describe("security and path traversal protection", () => {
    it("blocks ../, encoded %2e%2e, sibling prefix tricks, and escaping symlinks", async () => {
      const secretFile = path.join(tempParentDir, "secret.txt");
      await writeFile(secretFile, "TOP SECRET", "utf8");

      const siblingDir = path.join(tempParentDir, "dist-secret");
      await mkdir(siblingDir, { recursive: true });
      await writeFile(path.join(siblingDir, "leak.txt"), "SIBLING SECRET", "utf8");

      const escapingLink = path.join(outputDir, "escape.txt");
      await symlink(secretFile, escapingLink);

      const server = trackServer(createDevServer({ outputDir, port: 0 }));
      await server.start();

      const dotDotRes = await rawGet(server.host, server.port, "/../secret.txt");
      expect([403, 404]).toContain(dotDotRes.statusCode);
      expect(dotDotRes.body).not.toContain("TOP SECRET");

      const encodedRes = await rawGet(server.host, server.port, "/%2e%2e/secret.txt");
      expect([403, 404]).toContain(encodedRes.statusCode);
      expect(encodedRes.body).not.toContain("TOP SECRET");

      const siblingRes = await rawGet(server.host, server.port, "/../dist-secret/leak.txt");
      expect([403, 404]).toContain(siblingRes.statusCode);
      expect(siblingRes.body).not.toContain("SIBLING SECRET");

      const symlinkRes = await rawGet(server.host, server.port, "/escape.txt");
      expect([403, 404]).toContain(symlinkRes.statusCode);
      expect(symlinkRes.body).not.toContain("TOP SECRET");
    });

    it("returns 400 on malformed percent-encoding", async () => {
      const server = trackServer(createDevServer({ outputDir, port: 0 }));
      await server.start();

      const res = await rawGet(server.host, server.port, "/%E0%A4%A");
      expect(res.statusCode).toBe(400);
    });
  });
});

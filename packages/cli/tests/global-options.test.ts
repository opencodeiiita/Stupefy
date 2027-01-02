import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createProgram } from "../src/program.js";
import { resolveGlobalOptions } from "../src/utils/index.js";

const tempDirs: string[] = [];

async function makeTempDir(prefix = "stupefy-cli-global-options-"): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function makeSilentProgram() {
  const program = createProgram();
  program.exitOverride();
  program.configureOutput({
    writeOut: () => {},
    writeErr: () => {},
  });
  return program;
}

function parseRootOptions(args: string[]) {
  const program = makeSilentProgram();
  program.action(() => {});
  program.parse(["node", "stupefy", ...args], { from: "node" });
  return program;
}

afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all(tempDirs.map((dir) => fs.rm(dir, { recursive: true, force: true })));
  tempDirs.length = 0;
});

describe("global CLI options", () => {
  it("returns default values when no global flags are passed", () => {
    const program = parseRootOptions([]);

    const options = resolveGlobalOptions(program);

    expect(options.verbose).toBe(false);
    expect(options.quiet).toBe(false);
    expect(options.cwd).toBe(path.resolve(process.cwd()));
    expect(path.isAbsolute(options.cwd)).toBe(true);
    expect(options.config).toBeUndefined();
  });

  it("parses all four global flags cleanly", async () => {
    const workspace = await makeTempDir();

    const verboseProgram = parseRootOptions(["-v", "-c", "custom.config.json", "--cwd", workspace]);
    expect(resolveGlobalOptions(verboseProgram)).toEqual({
      verbose: true,
      quiet: false,
      cwd: path.resolve(workspace),
      config: path.resolve(workspace, "custom.config.json"),
    });

    const quietProgram = parseRootOptions([
      "-q",
      "--config",
      "other.config.json",
      "--cwd",
      workspace,
    ]);
    expect(resolveGlobalOptions(quietProgram)).toEqual({
      verbose: false,
      quiet: true,
      cwd: path.resolve(workspace),
      config: path.resolve(workspace, "other.config.json"),
    });
  });

  it("parses global --quiet both before and after the init subcommand", async () => {
    const beforeDir = await makeTempDir();
    vi.spyOn(process, "cwd").mockReturnValue(beforeDir);
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    const beforeProgram = makeSilentProgram();
    await beforeProgram.parseAsync(["node", "stupefy", "--quiet", "init", "my-blog"]);
    expect(resolveGlobalOptions(beforeProgram).quiet).toBe(true);
    expect((await fs.stat(path.join(beforeDir, "my-blog", "stupefy.config.json"))).isFile()).toBe(
      true,
    );
    expect(logSpy).not.toHaveBeenCalled();

    const afterDir = await makeTempDir();
    vi.spyOn(process, "cwd").mockReturnValue(afterDir);
    logSpy.mockClear();

    const afterProgram = makeSilentProgram();
    await afterProgram.parseAsync(["node", "stupefy", "init", "my-blog", "--quiet"]);
    expect(resolveGlobalOptions(afterProgram).quiet).toBe(true);
    expect((await fs.stat(path.join(afterDir, "my-blog", "stupefy.config.json"))).isFile()).toBe(
      true,
    );
    expect(logSpy).not.toHaveBeenCalled();
  });

  it("throws when --verbose and --quiet are passed together", () => {
    const program = parseRootOptions(["--verbose", "--quiet"]);

    expect(() => resolveGlobalOptions(program)).toThrow(/--verbose.*--quiet/i);
  });

  it.each([
    ["empty --cwd", ["--cwd", ""], /Invalid --cwd path:.*cannot be empty/i],
    ["whitespace-only --cwd", ["--cwd", "   \t  "], /Invalid --cwd path:.*cannot be empty/i],
    ["null character in --cwd", ["--cwd", "bad\0dir"], /Invalid --cwd path:.*null characters/i],
    ["empty --config", ["--config", ""], /Invalid --config path:.*cannot be empty/i],
    [
      "whitespace-only --config",
      ["--config", "   \n  "],
      /Invalid --config path:.*cannot be empty/i,
    ],
    [
      "null character in --config",
      ["--config", "bad\0.json"],
      /Invalid --config path:.*null characters/i,
    ],
  ])("rejects %s", (_label, args, expectedError) => {
    const program = parseRootOptions(args);

    expect(() => resolveGlobalOptions(program)).toThrow(expectedError);
  });

  it("rejects a non-existent --cwd directory", async () => {
    const workspace = await makeTempDir();
    const missingDir = path.join(workspace, "does-not-exist");

    const program = parseRootOptions(["--cwd", missingDir]);

    expect(() => resolveGlobalOptions(program)).toThrow(/does not exist/i);
  });

  it("rejects a --cwd path that points to a regular file", async () => {
    const workspace = await makeTempDir();
    const filePath = path.join(workspace, "not-a-dir.txt");
    await fs.writeFile(filePath, "hello");

    const program = parseRootOptions(["--cwd", filePath]);

    expect(() => resolveGlobalOptions(program)).toThrow(/not a directory/i);
  });

  it("resolves a relative --config path relative to the resolved --cwd", async () => {
    const workspace = await makeTempDir();
    const nestedDir = path.join(workspace, "site");
    await fs.mkdir(nestedDir);

    const program = parseRootOptions([
      "--cwd",
      nestedDir,
      "--config",
      path.join("configs", "site.json"),
    ]);

    const options = resolveGlobalOptions(program);
    expect(options.cwd).toBe(path.resolve(nestedDir));
    expect(options.config).toBe(path.resolve(nestedDir, "configs", "site.json"));
  });

  it("keeps an absolute --config path absolute even when --cwd is set", async () => {
    const workspace = await makeTempDir();
    const absoluteConfig = path.join(os.tmpdir(), "stupefy-absolute-config.json");

    const program = parseRootOptions(["--cwd", workspace, "--config", absoluteConfig]);

    const options = resolveGlobalOptions(program);
    expect(options.cwd).toBe(path.resolve(workspace));
    expect(options.config).toBe(path.resolve(absoluteConfig));
    expect(path.isAbsolute(options.config ?? "")).toBe(true);
  });
});

describe("stupefy init with global options", () => {
  it("creates the project inside the directory supplied via --cwd", async () => {
    const workspace = await makeTempDir();
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    const program = makeSilentProgram();
    await program.parseAsync(["node", "stupefy", "init", "my-blog", "--cwd", workspace]);

    const projectDir = path.join(workspace, "my-blog");
    expect((await fs.stat(path.join(projectDir, "stupefy.config.json"))).isFile()).toBe(true);
    expect(logSpy).toHaveBeenCalled();
  });

  it("suppresses normal informational output when --quiet is passed", async () => {
    const workspace = await makeTempDir();
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    const program = makeSilentProgram();
    await program.parseAsync(["node", "stupefy", "init", "my-blog", "--quiet"]);

    expect((await fs.stat(path.join(workspace, "my-blog", "stupefy.config.json"))).isFile()).toBe(
      true,
    );
    expect(logSpy).not.toHaveBeenCalled();
  });

  it("does not suppress error output when --quiet is passed", async () => {
    const workspace = await makeTempDir();
    const badTarget = path.join(workspace, "a-file.txt");
    await fs.writeFile(badTarget, "data");

    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const errors: string[] = [];

    const program = createProgram();
    program.exitOverride();
    program.configureOutput({
      writeOut: () => {},
      writeErr: (str) => errors.push(str),
    });

    await expect(
      program.parseAsync(["node", "stupefy", "init", badTarget, "--quiet"]),
    ).rejects.toThrow(/not a directory/i);
    expect(logSpy).not.toHaveBeenCalled();
    expect(errors.join("")).toMatch(/not a directory/i);
  });
});

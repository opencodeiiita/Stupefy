import { afterEach, describe, expect, it } from "vitest";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { loadConfig } from "../src/config/loader.js";

describe("loadConfig", () => {
  let projectRoot: string;

  afterEach(async () => {
    if (projectRoot) {
      await rm(projectRoot, { recursive: true, force: true });
    }
  });

  async function createProject() {
    projectRoot = await mkdtemp(path.join(tmpdir(), "stupefy-config-test-"));

    return projectRoot;
  }

  it("should return default config when no config file exists", async () => {
    const root = await createProject();

    const config = await loadConfig({ projectRoot: root });

    expect(config.title).toBe("My Stupefy Site");
    expect(config.contentDir).toBe(path.resolve(root, "content"));
    expect(config.outputDir).toBe(path.resolve(root, "dist"));
    expect(config.assetsDir).toBe(path.resolve(root, "assets"));
  });

  it("should load JSON configuration", async () => {
    const root = await createProject();

    await writeFile(
      path.join(root, "stupefy.config.json"),
      JSON.stringify({
        title: "JSON Test Site",
        contentDir: "articles",
      }),
    );

    const config = await loadConfig({ projectRoot: root });

    expect(config.title).toBe("JSON Test Site");
    expect(config.contentDir).toBe(path.resolve(root, "articles"));
  });

  it("should load JavaScript configuration", async () => {
    const root = await createProject();

    await writeFile(
      path.join(root, "stupefy.config.js"),
      `export default {
                title: "JavaScript Test Site",
                contentDir: "posts"
            };`,
    );

    const config = await loadConfig({ projectRoot: root });

    expect(config.title).toBe("JavaScript Test Site");
    expect(config.contentDir).toBe(path.resolve(root, "posts"));
  });

  it("should load TypeScript configuration", async () => {
    const root = await createProject();

    await writeFile(
      path.join(root, "stupefy.config.ts"),
      `import type { StupefyConfig } from "@stupefy/shared";

            const config: Pick<StupefyConfig, "title"> = {
                title: "TypeScript Test Site"
            };

            export default config;`,
    );

    const config = await loadConfig({ projectRoot: root });

    expect(config.title).toBe("TypeScript Test Site");
  });

  it("should load the explicitly specified config file", async () => {
    const root = await createProject();

    await writeFile(
      path.join(root, "custom.config.json"),
      JSON.stringify({
        title: "Explicit Config Site",
      }),
    );

    const config = await loadConfig({
      projectRoot: root,
      configPath: "custom.config.json",
    });

    expect(config.title).toBe("Explicit Config Site");
  });

  it("should resolve all relative directory paths against projectRoot", async () => {
    const root = await createProject();

    await writeFile(
      path.join(root, "stupefy.config.json"),
      JSON.stringify({
        title: "Path Test Site",
        contentDir: "articles",
        outputDir: "build",
        assetsDir: "static",
      }),
    );

    const config = await loadConfig({ projectRoot: root });

    expect(config.contentDir).toBe(path.resolve(root, "articles"));
    expect(config.outputDir).toBe(path.resolve(root, "build"));
    expect(config.assetsDir).toBe(path.resolve(root, "static"));
  });

  it("should prioritize JSON over TypeScript and JavaScript configs", async () => {
    const root = await createProject();

    await writeFile(path.join(root, "stupefy.config.json"), JSON.stringify({ title: "JSON Site" }));

    await writeFile(
      path.join(root, "stupefy.config.ts"),
      `export default { title: "TypeScript Site" };`,
    );

    await writeFile(
      path.join(root, "stupefy.config.js"),
      `export default { title: "JavaScript Site" };`,
    );

    const config = await loadConfig({ projectRoot: root });

    expect(config.title).toBe("JSON Site");
  });

  it("should report validation errors clearly", async () => {
    const root = await createProject();

    await writeFile(path.join(root, "stupefy.config.json"), JSON.stringify({ title: "" }));

    await expect(loadConfig({ projectRoot: root })).rejects.toThrow(/title/i);
  });
  it("should report malformed JSON with the file path", async () => {
    const root = await createProject();
    const configPath = path.join(root, "stupefy.config.json");

    await writeFile(configPath, "{ invalid json");

    await expect(loadConfig({ projectRoot: root })).rejects.toThrow(/stupefy\.config\.json/i);
  });

  it("should reject a missing explicitly specified config file", async () => {
    const root = await createProject();

    await expect(
      loadConfig({
        projectRoot: root,
        configPath: "missing.config.json",
      }),
    ).rejects.toThrow(/missing\.config\.json/i);
  });

  it("should preserve absolute directory paths", async () => {
    const root = await createProject();

    const absoluteContentDir = path.resolve(tmpdir(), "my-content");
    const absoluteOutputDir = path.resolve(tmpdir(), "my-output");
    const absoluteAssetsDir = path.resolve(tmpdir(), "my-assets");

    await writeFile(
      path.join(root, "stupefy.config.json"),
      JSON.stringify({
        title: "Absolute Paths Test",
        contentDir: absoluteContentDir,
        outputDir: absoluteOutputDir,
        assetsDir: absoluteAssetsDir,
      }),
    );

    const config = await loadConfig({ projectRoot: root });

    expect(config.contentDir).toBe(absoluteContentDir);
    expect(config.outputDir).toBe(absoluteOutputDir);
    expect(config.assetsDir).toBe(absoluteAssetsDir);
  });
});

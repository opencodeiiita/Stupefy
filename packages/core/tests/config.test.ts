import { DEFAULT_CONFIG_VALUES, type StupefyConfig } from "@stupefy/shared";
import { describe, expect, it } from "vitest";
import {
  ConfigValidationError,
  DEFAULT_CONFIG,
  createDefaultConfig,
  stupefyConfigSchema,
  validateConfig,
} from "../src/index.js";

describe("@stupefy/core config schema and validation", () => {
  it("validates a minimal config and applies shared defaults", () => {
    const config = validateConfig({ title: "My Blog" });

    expect(config).toEqual({
      title: "My Blog",
      contentDir: DEFAULT_CONFIG_VALUES.contentDir,
      outputDir: DEFAULT_CONFIG_VALUES.outputDir,
      assetsDir: DEFAULT_CONFIG_VALUES.assetsDir,
      theme: DEFAULT_CONFIG_VALUES.theme,
      postsPerPage: DEFAULT_CONFIG_VALUES.postsPerPage,
      includeDrafts: false,
    });
  });

  it("validates a full configuration with all optional fields", () => {
    const input: StupefyConfig = {
      title: "Stupefy Docs",
      description: "Static site generator documentation",
      url: "https://example.com",
      contentDir: "docs",
      outputDir: "public",
      assetsDir: "static",
      theme: "minimal",
      postsPerPage: 25,
      includeDrafts: true,
      navigation: [
        { label: "Home", url: "/" },
        { label: "Guide", url: "/guide" },
        { label: "External", url: "https://example.com/docs" },
      ],
      themeConfig: {
        primaryColor: "#157367",
        fontFamily: "Inter",
      },
    };

    const validated = validateConfig(input);
    expect(validated).toEqual(input);
    expect(stupefyConfigSchema.safeParse(input).success).toBe(true);
  });

  it("builds a complete config via createDefaultConfig", () => {
    const config = createDefaultConfig({
      title: "Starter Site",
      postsPerPage: 5,
      description: undefined,
    });

    expect(config.title).toBe("Starter Site");
    expect(config.postsPerPage).toBe(5);
    expect(config.contentDir).toBe(DEFAULT_CONFIG.contentDir);
    expect(config.includeDrafts).toBe(false);
    expect("description" in config).toBe(false);
  });

  it("rejects missing or blank title with a clear field error", () => {
    expect(() => validateConfig({})).toThrow(ConfigValidationError);
    expect(() => validateConfig({ title: "   " })).toThrow(/title/i);
  });

  it("rejects non-object root inputs cleanly", () => {
    try {
      validateConfig(null);
      expect.unreachable("Expected validateConfig(null) to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigValidationError);
      const err = error as ConfigValidationError;
      expect(err.issues[0]?.field).toBe("config");
    }
  });

  it("rejects invalid site URLs", () => {
    expect(() => validateConfig({ title: "Site", url: "not-a-valid-url" })).toThrow(/url/i);
    expect(() => validateConfig({ title: "Site", url: "ftp://example.com" })).toThrow(/url/i);
  });

  it("rejects non-positive or non-integer postsPerPage", () => {
    expect(() => validateConfig({ title: "Site", postsPerPage: 0 })).toThrow(/postsPerPage/);
    expect(() => validateConfig({ title: "Site", postsPerPage: -5 })).toThrow(/postsPerPage/);
    expect(() => validateConfig({ title: "Site", postsPerPage: 2.5 })).toThrow(/postsPerPage/);
  });

  it("rejects empty directory paths and path traversal segments", () => {
    expect(() => validateConfig({ title: "Site", contentDir: "" })).toThrow(/contentDir/);
    expect(() => validateConfig({ title: "Site", outputDir: "../outside" })).toThrow(/outputDir/);
    expect(() => validateConfig({ title: "Site", assetsDir: "assets/../../etc" })).toThrow(
      /assetsDir/,
    );
    expect(() => validateConfig({ title: "Site", theme: ".." })).toThrow(/theme/);
  });

  it("rejects invalid navigation entries with indexed field paths", () => {
    try {
      validateConfig({
        title: "Site",
        navigation: [
          { label: "Home", url: "/" },
          { label: "", url: "not a url" },
        ],
      });
      expect.unreachable("Expected invalid navigation to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigValidationError);
      const err = error as ConfigValidationError;
      const fields = err.issues.map((issue) => issue.field);
      expect(fields).toContain("navigation[1].label");
      expect(fields).toContain("navigation[1].url");
      expect(err.message).toContain("navigation[1].label");
      expect(err.message).toContain("navigation[1].url");
    }
  });

  it("rejects non-string values in themeConfig", () => {
    expect(() =>
      validateConfig({
        title: "Site",
        themeConfig: { accent: 123 },
      }),
    ).toThrow(/themeConfig/);
  });

  it("reports multiple invalid fields together in one error", () => {
    try {
      validateConfig({
        title: "",
        url: "bad",
        postsPerPage: -1,
        contentDir: "../escape",
      });
      expect.unreachable("Expected multiple validation errors");
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigValidationError);
      const err = error as ConfigValidationError;
      const fields = err.issues.map((issue) => issue.field);
      expect(fields).toEqual(
        expect.arrayContaining(["title", "url", "postsPerPage", "contentDir"]),
      );
    }
  });
});

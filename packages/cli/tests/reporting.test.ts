import type { BuildResult } from "@stupefy/shared";
import { describe, expect, it } from "vitest";
import { formatBuildResult } from "../src/utils/index.js";

const result: BuildResult = {
  success: true,
  pagesGenerated: 2,
  assetsCopied: 1,
  duration: 42.3,
  warnings: [],
  errors: [],
};

const failure: BuildResult = {
  ...result,
  success: false,
  pagesGenerated: 1,
  assetsCopied: 0,
  duration: 1250,
  warnings: ["Missing title"],
  errors: ["Render failed", "Write failed"],
};

describe("formatBuildResult", () => {
  it("summarizes successful builds in milliseconds", () => {
    expect(formatBuildResult(result)).toBe(
      "Build succeeded in 42 ms: 2 pages generated, 1 asset copied",
    );
  });

  it("lists warnings on successful builds and switches to seconds at 1000 ms", () => {
    expect(formatBuildResult({ ...result, duration: 1000, warnings: ["Missing title"] })).toBe(
      "Build succeeded in 1.00 s: 2 pages generated, 1 asset copied\nWarning: Missing title",
    );
  });

  it("keeps partial counts, elapsed time and all diagnostics on failure", () => {
    expect(formatBuildResult(failure)).toBe(
      [
        "Build failed in 1.25 s: 1 page generated, 0 assets copied",
        "Error: Render failed",
        "Error: Write failed",
        "Warning: Missing title",
      ].join("\n"),
    );
  });

  it("shows individual metrics and diagnostic counts in verbose mode", () => {
    expect(formatBuildResult(failure, { verbose: true })).toContain(
      "Pages generated: 1\nAssets copied: 0\nDuration: 1.25 s\nWarnings: 1\nErrors: 2",
    );
  });

  it("prioritizes quiet mode but never hides a failed build", () => {
    const options = { quiet: true, verbose: true };
    expect(formatBuildResult(result, options)).toBe("");
    expect(formatBuildResult(failure, options)).toBe(
      "Build failed\nError: Render failed\nError: Write failed",
    );
    expect(formatBuildResult({ ...failure, errors: [] }, options)).toBe("Build failed");
  });
});

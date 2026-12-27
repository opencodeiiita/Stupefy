import { afterEach, describe, expect, it, vi } from "vitest";
import { createBuildReporter } from "../src/build/reporting.js";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createBuildReporter", () => {
  it("accumulates individual and batch counts and measures elapsed milliseconds", () => {
    vi.spyOn(performance, "now").mockReturnValueOnce(50).mockReturnValueOnce(62.5);
    const reporter = createBuildReporter();
    reporter.addPages();
    reporter.addPages(3);
    reporter.addAssets(0);
    reporter.addAssets(5);
    reporter.addAssets();

    expect(reporter.finalize()).toEqual({
      success: true,
      pagesGenerated: 4,
      assetsCopied: 6,
      warnings: [],
      errors: [],
      duration: 12.5,
    });
  });

  it("never reports negative elapsed time", () => {
    vi.spyOn(performance, "now").mockReturnValueOnce(10).mockReturnValueOnce(9);
    expect(createBuildReporter().finalize().duration).toBe(0);
  });

  it.each([-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER])(
    "rejects invalid or overflowing increments of %s without changing either count",
    (count) => {
      const reporter = createBuildReporter();
      reporter.addPages();
      reporter.addAssets();
      expect(() => reporter.addPages(count)).toThrow(RangeError);
      expect(() => reporter.addAssets(count)).toThrow(RangeError);
      expect(reporter.finalize()).toMatchObject({ pagesGenerated: 1, assetsCopied: 1 });
    },
  );

  it("keeps warnings non-fatal and records errors without exposing stacks", () => {
    const reporter = createBuildReporter();
    reporter.addPages(2);
    reporter.warn("Missing title");
    reporter.warn(new Error("Unknown tag"));
    const before = reporter.finalize();
    reporter.error(new Error("Render failed"));
    reporter.error("Write failed");
    expect(before).toMatchObject({
      success: true,
      warnings: ["Missing title", "Unknown tag"],
      errors: [],
    });
    expect(reporter.finalize()).toMatchObject({
      success: false,
      pagesGenerated: 2,
      errors: ["Render failed", "Write failed"],
    });
  });

  it("isolates builds and supports explicit failure without an error message", () => {
    const reporter = createBuildReporter();
    reporter.warn(new TypeError());
    expect(reporter.finalize({ failed: true })).toMatchObject({
      success: false,
      warnings: ["TypeError"],
      errors: [],
    });
    expect(createBuildReporter().finalize()).toMatchObject({ success: true, warnings: [] });
  });
});

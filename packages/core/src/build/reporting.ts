import type { BuildResult } from "@stupefy/shared";

function increment(total: number, count: number): number {
  if (count < 0 || !Number.isSafeInteger(count) || !Number.isSafeInteger(total + count)) {
    throw new RangeError("Build counts must remain non-negative safe integers");
  }
  return total + count;
}

function message(value: string | Error): string {
  return typeof value === "string" ? value : value.message || value.name;
}

/**
 * Collect one build's progress without writing to the terminal.
 * Counts default to increments of one. Invalid increments throw a RangeError
 * before changing the accumulated totals.
 */
export function createBuildReporter() {
  const startedAt = performance.now();
  let pagesGenerated = 0;
  let assetsCopied = 0;
  const warnings: string[] = [];
  const errors: string[] = [];

  return {
    addPages(count = 1) {
      pagesGenerated = increment(pagesGenerated, count);
    },
    addAssets(count = 1) {
      assetsCopied = increment(assetsCopied, count);
    },
    warn(warning: string | Error) {
      warnings.push(message(warning));
    },
    error(error: string | Error) {
      errors.push(message(error));
    },
    /** Return a snapshot. A stage may fail without providing an error message. */
    finalize({ failed = false } = {}): BuildResult {
      return {
        success: !failed && errors.length === 0,
        pagesGenerated,
        assetsCopied,
        warnings: [...warnings],
        errors: [...errors],
        duration: Math.max(0, performance.now() - startedAt),
      };
    },
  };
}

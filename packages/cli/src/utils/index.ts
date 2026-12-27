export { resolveGlobalOptions, type GlobalCliOptions } from "./options.js";
import type { BuildResult } from "@stupefy/shared";

/** Control how much detail appears in a CLI build summary. */
export interface BuildFormatOptions {
  /** Hide progress and warnings, but always show failures. Overrides verbose. */
  quiet?: boolean;
  /** Show each metric on its own line with diagnostic counts. */
  verbose?: boolean;
}

function formatDuration(ms: number): string {
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`;
}

/** Format a result without printing it or changing the process exit code. */
export function formatBuildResult(result: BuildResult, options: BuildFormatOptions = {}): string {
  const { success, pagesGenerated, assetsCopied, duration, warnings, errors } = result;
  if (options.quiet && success) return "";

  const status = success ? "Build succeeded" : "Build failed";
  const time = formatDuration(duration);
  const lines: string[] = [];
  if (options.quiet) {
    lines.push(status);
  } else if (options.verbose) {
    lines.push(
      status,
      `Pages generated: ${pagesGenerated}`,
      `Assets copied: ${assetsCopied}`,
      `Duration: ${time}`,
      `Warnings: ${warnings.length}`,
      `Errors: ${errors.length}`,
    );
  } else {
    const pages = pagesGenerated === 1 ? "page" : "pages";
    const assets = assetsCopied === 1 ? "asset" : "assets";
    lines.push(
      `${status} in ${time}: ${pagesGenerated} ${pages} generated, ${assetsCopied} ${assets} copied`,
    );
  }

  for (const error of errors) lines.push(`Error: ${error}`);
  if (!options.quiet) {
    for (const warning of warnings) lines.push(`Warning: ${warning}`);
  }
  return lines.join("\n");
}
export * from "./logger.js";

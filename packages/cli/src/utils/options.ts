import { statSync } from "node:fs";
import path from "node:path";
import type { Command } from "commander";

/**
 * Resolved global CLI options available to all subcommands.
 */
export interface GlobalCliOptions {
  /** Enable verbose logging output. */
  verbose: boolean;
  /** Suppress non-error output. */
  quiet: boolean;
  /** Absolute path to the working directory. */
  cwd: string;
  /** Absolute path to the configuration file, when specified. */
  config?: string;
}

interface RawGlobalCliOptions {
  verbose?: boolean;
  quiet?: boolean;
  cwd?: string;
  config?: string;
}

function isErrnoCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === code
  );
}

function validatePathOption(value: string, flagName: string): string {
  if (value.includes("\0")) {
    throw new Error(`Invalid ${flagName} path: path contains null characters.`);
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new Error(`Invalid ${flagName} path: path cannot be empty.`);
  }

  return trimmed;
}

/**
 * Reads, validates, and resolves global CLI options from the root Commander program.
 *
 * @param program - The root Commander program (or a subcommand attached to it).
 * @returns Resolved global options with normalized absolute paths.
 * @throws If conflicting flags or invalid option values are provided.
 */
export function resolveGlobalOptions(program: Command): GlobalCliOptions {
  let root = program;
  while (root.parent !== null) {
    root = root.parent;
  }

  const raw = root.opts<RawGlobalCliOptions>();
  const verbose = Boolean(raw.verbose);
  const quiet = Boolean(raw.quiet);

  if (verbose && quiet) {
    throw new Error("Options --verbose and --quiet cannot be used together.");
  }

  const cwd =
    raw.cwd === undefined
      ? path.resolve(process.cwd())
      : path.resolve(validatePathOption(raw.cwd, "--cwd"));

  let cwdStats;
  try {
    cwdStats = statSync(cwd);
  } catch (error: unknown) {
    if (isErrnoCode(error, "ENOENT")) {
      throw new Error(`Invalid --cwd path: directory "${cwd}" does not exist.`, { cause: error });
    }

    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Cannot access --cwd path "${cwd}": ${message}`, { cause: error });
  }

  if (!cwdStats.isDirectory()) {
    throw new Error(`Invalid --cwd path: "${cwd}" exists and is not a directory.`);
  }

  if (raw.config === undefined) {
    return { verbose, quiet, cwd };
  }

  const validatedConfig = validatePathOption(raw.config, "--config");
  const config = path.resolve(cwd, validatedConfig);

  return { verbose, quiet, cwd, config };
}

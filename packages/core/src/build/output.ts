import fs from "node:fs/promises";
import path from "node:path";

export interface PrepareOutputOptions {
  outputDir: string;
  projectRoot: string;
  contentDir?: string;
  assetsDir?: string;
  clean?: boolean;
}

function resolveDirectory(value: string, field: string, root = process.cwd()): string {
  if (!value.trim() || value.includes("\0")) {
    throw new Error(`Invalid ${field}: ${JSON.stringify(value)}`);
  }
  return path.resolve(root, value);
}

function contains(parent: string, child: string): boolean {
  const relative = path.relative(parent, child);
  return (
    relative === "" ||
    (relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative))
  );
}

function overlaps(first: string, second: string): boolean {
  return contains(first, second) || contains(second, first);
}

async function resolveRealPath(location: string): Promise<string> {
  try {
    return await fs.realpath(location);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }

    const parent = path.dirname(location);
    if (parent === location) throw error;

    return path.join(await resolveRealPath(parent), path.basename(location));
  }
}

function validateOutput(output: string, project: string, sources: string[]): void {
  if (output === path.parse(output).root || contains(output, project)) {
    throw new Error(`Unsafe outputDir: ${output}`);
  }

  for (const source of sources) {
    if (overlaps(output, source)) {
      throw new Error(`Unsafe outputDir ${output}: overlaps source ${source}`);
    }
  }
}

export async function prepareOutputDirectory(options: PrepareOutputOptions): Promise<string> {
  const project = resolveDirectory(options.projectRoot, "projectRoot");
  const output = resolveDirectory(options.outputDir, "outputDir", project);

  const sources = [options.contentDir, options.assetsDir]
    .filter((value): value is string => value !== undefined)
    .map((value) => resolveDirectory(value, "source directory", project));

  validateOutput(output, project, sources);

  try {
    const [realOutput, realProject, ...realSources] = await Promise.all([
      resolveRealPath(output),
      resolveRealPath(project),
      ...sources.map(resolveRealPath),
    ]);

    validateOutput(realOutput, realProject, realSources);

    try {
      const stats = await fs.lstat(output);
      if (!stats.isDirectory()) {
        throw new Error(`outputDir is not a directory: ${output}`);
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }

    await fs.mkdir(output, { recursive: true });

    if (options.clean !== false) {
      for (const entry of await fs.readdir(output)) {
        await fs.rm(path.join(output, entry), {
          recursive: true,
          force: true,
        });
      }
    }

    return output;
  } catch (error) {
    throw new Error(`Failed to prepare output directory: ${output}`, {
      cause: error,
    });
  }
}

export async function writeOutputFile(
  outputDir: string,
  relativePath: string,
  content: string | Uint8Array,
): Promise<string> {
  const output = resolveDirectory(outputDir, "outputDir");

  if (
    !relativePath.trim() ||
    relativePath.includes("\0") ||
    path.isAbsolute(relativePath) ||
    path.win32.isAbsolute(relativePath) ||
    /^[a-z]:/i.test(relativePath)
  ) {
    throw new Error(`Unsafe output file path: ${relativePath}`);
  }

  const destination = path.resolve(output, relativePath.replace(/\\/g, "/"));

  if (destination === output || !contains(output, destination)) {
    throw new Error(`Output file escapes outputDir: ${relativePath}`);
  }

  try {
    const realOutput = await resolveRealPath(output);
    const realDestination = await resolveRealPath(destination);

    if (realDestination === realOutput || !contains(realOutput, realDestination)) {
      throw new Error(`Output file escapes outputDir: ${relativePath}`);
    }

    try {
      const stats = await fs.lstat(destination);
      if (stats.isSymbolicLink()) {
        throw new Error(`Cannot write to symbolic link: ${destination}`);
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }

    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.writeFile(destination, content);

    return destination;
  } catch (error) {
    throw new Error(`Failed to write output file: ${destination}`, {
      cause: error,
    });
  }
}

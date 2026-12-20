import path from "node:path";
import { cosmiconfig } from "cosmiconfig";
import { createDefaultConfig } from "./defaults.js";
import { validateConfig } from "./schema.js";
import type { StupefyConfig } from "@stupefy/shared";

/**
 * Options for loading a Stupefy site configuration.
 */
export type LoadConfigOptions = {
  /**
   * Root directory of the project. Defaults to `process.cwd()`.
   */
  projectRoot?: string;
  /**
   * Explicit path to a configuration file, resolved relative to `projectRoot`.
   * When omitted, the loader searches `projectRoot` for a default config file.
   */
  configPath?: string;
};

/**
 * Resolves relative directory paths in a validated configuration against the project root.
 *
 * @param config - Validated Stupefy configuration.
 * @param projectRoot - Absolute path to the project root directory.
 * @returns A new configuration object with resolved `contentDir`, `outputDir`, and `assetsDir` paths.
 */
function resolveConfigPaths(config: StupefyConfig, projectRoot: string): StupefyConfig {
  return {
    ...config,
    contentDir: path.resolve(projectRoot, config.contentDir),
    outputDir: path.resolve(projectRoot, config.outputDir),
    assetsDir: path.resolve(projectRoot, config.assetsDir),
  };
}

/**
 * Loads, validates, and resolves the Stupefy configuration for a project.
 *
 * When `options.configPath` is provided, that file is loaded directly and must exist.
 * Otherwise, `projectRoot` is searched for `stupefy.config.{json,ts,js}`, falling back
 * to a default configuration if no file is found.
 *
 * @param options - Optional loader settings such as `projectRoot` and `configPath`.
 * @returns A validated `StupefyConfig` with absolute directory paths.
 * @throws If an explicit config file is missing, a config file fails to load or parse, or validation fails.
 */
export async function loadConfig(options?: LoadConfigOptions): Promise<StupefyConfig> {
  const projectRoot = path.resolve(options?.projectRoot ?? process.cwd());

  const explorer = cosmiconfig("stupefy", {
    searchPlaces: ["stupefy.config.json", "stupefy.config.ts", "stupefy.config.js"],
    searchStrategy: "none",
  });

  let rawConfig: unknown;

  if (options?.configPath !== undefined) {
    const configFilePath = path.resolve(projectRoot, options.configPath);
    let result;

    try {
      result = await explorer.load(configFilePath);
    } catch (error) {
      throw new Error(
        `Failed to load configuration file "${configFilePath}": ${
          error instanceof Error ? error.message : String(error)
        }`,
        { cause: error },
      );
    }

    if (!result) {
      throw new Error(`No configuration found at: ${configFilePath}`);
    }

    rawConfig = result.config;
  } else {
    let result;

    try {
      result = await explorer.search(projectRoot);
    } catch (error) {
      throw new Error(
        `Failed to search for configuration in "${projectRoot}": ${
          error instanceof Error ? error.message : String(error)
        }`,
        { cause: error },
      );
    }

    if (!result) {
      rawConfig = createDefaultConfig({
        title: "My Stupefy Site",
      });
    } else {
      rawConfig = result.config;
    }
  }

  const config = validateConfig(rawConfig);

  return resolveConfigPaths(config, projectRoot);
}

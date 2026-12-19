import path from "node:path";
import { cosmiconfig } from "cosmiconfig";
import { createDefaultConfig } from "./defaults.js";
import { validateConfig } from "./schema.js";
import type { StupefyConfig } from "@stupefy/shared";

export type LoadConfigOptions = {
  projectRoot?: string;
  configPath?: string;
};

function resolveConfigPaths(config: StupefyConfig, projectRoot: string): StupefyConfig {
  return {
    ...config,
    contentDir: path.resolve(projectRoot, config.contentDir),
    outputDir: path.resolve(projectRoot, config.outputDir),
    assetsDir: path.resolve(projectRoot, config.assetsDir),
  };
}

export async function loadConfig(options?: LoadConfigOptions): Promise<StupefyConfig> {
  const projectRoot = path.resolve(options?.projectRoot ?? process.cwd());

  const explorer = cosmiconfig("stupefy", {
    searchPlaces: ["stupefy.config.json", "stupefy.config.ts", "stupefy.config.js"],
    searchStrategy: "none",
  });

  let rawConfig: unknown;

  if (options?.configPath) {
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
    const result = await explorer.search(projectRoot);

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

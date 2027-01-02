import fs from "node:fs/promises";
import path from "node:path";
import fg from "fast-glob";
import type { ContentType } from "@stupefy/shared";

/**
 * Options for discovering Markdown content files.
 */
export interface DiscoverContentOptions {
  /** Directory containing Markdown content files. */
  contentDir: string;
  /** Optional glob patterns to exclude from discovery. */
  exclude?: string[];
}

/**
 * Represents a discovered Markdown file with normalized native and POSIX paths.
 */
export interface DiscoveredFile {
  /** Resolved native filesystem path to the file. */
  absolutePath: string;
  /** Path relative to `contentDir`, normalized with POSIX `/` separators. */
  relativePath: string;
}

/**
 * Maps top-level directory names under `contentDir` to content types.
 * Extensible for future collection types beyond `"post"` and `"page"`.
 */
export type ContentTypeMapping<T extends string = ContentType> = Readonly<Record<string, T>>;

/**
 * Default directory-to-type mapping matching `templates/starter/`.
 */
export const DEFAULT_CONTENT_TYPE_MAPPING: ContentTypeMapping<ContentType> = Object.freeze({
  posts: "post",
  pages: "page",
});

/**
 * Default fallback content type for files outside any mapped directory.
 */
export const DEFAULT_FALLBACK_CONTENT_TYPE: ContentType = "page";

/**
 * Indicates which rule determined a file's content type.
 */
export type ClassificationSource = "frontmatter" | "directory" | "fallback";

/**
 * Options controlling how a relative content path is classified.
 */
export interface ClassifyContentOptions<T extends string = ContentType> {
  /**
   * Custom directory-to-type mappings. Merged on top of `DEFAULT_CONTENT_TYPE_MAPPING`
   * unless `replaceDefaultMapping` is set to `true`.
   */
  directoryTypes?: ContentTypeMapping<T>;
  /**
   * When `true`, uses only `directoryTypes` instead of merging with `DEFAULT_CONTENT_TYPE_MAPPING`.
   * Defaults to `false`.
   */
  replaceDefaultMapping?: boolean;
  /**
   * Fallback type for files outside any mapped directory.
   * Defaults to `"page"`.
   */
  fallbackType?: T;
  /**
   * Explicit frontmatter `type` override, if present on the document.
   */
  frontmatterType?: unknown;
}

/**
 * Result of classifying a content file path.
 */
export interface ContentClassificationResult<T extends string = ContentType> {
  /** Resolved content type. */
  type: T;
  /** Rule that produced the classification. */
  source: ClassificationSource;
  /** Top-level directory under `contentDir`, if the file is inside a subdirectory. */
  directory?: string;
}

/**
 * Options for discovering and classifying Markdown content files.
 */
export interface DiscoverClassifiedContentOptions<
  T extends string = ContentType,
> extends DiscoverContentOptions {
  /** Custom directory-to-type mappings. */
  directoryTypes?: ContentTypeMapping<T>;
  /** When `true`, uses only `directoryTypes` instead of merging with defaults. */
  replaceDefaultMapping?: boolean;
  /** Fallback type for files outside any mapped directory. Defaults to `"page"`. */
  fallbackType?: T;
  /**
   * Optional resolver returning a frontmatter `type` override for a discovered file.
   */
  getFrontmatterType?: (file: DiscoveredFile) => unknown;
}

/**
 * A discovered Markdown file enriched with content classification metadata.
 */
export interface ClassifiedDiscoveredFile<T extends string = ContentType> extends DiscoveredFile {
  /** Resolved content type for the discovered file. */
  type: T;
  /** Rule that produced the classification. */
  classificationSource: ClassificationSource;
  /** Top-level directory under `contentDir`, if the file is inside a subdirectory. */
  directory?: string;
}

function normalizeDirectoryKey(directory: string): string {
  return directory
    .replace(/\\/g, "/")
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .toLowerCase();
}

function extractTopLevelDirectory(relativePath: string): string | undefined {
  const normalized = path.posix
    .normalize(relativePath.replace(/\\/g, "/"))
    .replace(/^\.\//, "")
    .replace(/^\/+/, "");

  const segments = normalized.split("/").filter(Boolean);

  if (segments.length <= 1) {
    return undefined;
  }

  return segments[0];
}

function buildNormalizedDirectoryMap<T extends string>(
  options?: Pick<ClassifyContentOptions<T>, "directoryTypes" | "replaceDefaultMapping">,
): Map<string, T> {
  const map = new Map<string, T>();

  if (options?.replaceDefaultMapping !== true) {
    for (const [dir, type] of Object.entries(DEFAULT_CONTENT_TYPE_MAPPING)) {
      map.set(normalizeDirectoryKey(dir), type as T);
    }
  }

  if (options?.directoryTypes) {
    for (const [dir, type] of Object.entries(options.directoryTypes)) {
      const normalizedKey = normalizeDirectoryKey(dir);
      if (normalizedKey) {
        map.set(normalizedKey, type);
      }
    }
  }

  return map;
}

/**
 * Classifies a content file based on its relative path under `contentDir`.
 *
 * Resolution order:
 * 1. Explicit non-empty `options.frontmatterType` override (must match a known type in the mapping or fallback).
 * 2. Top-level directory match against the configured directory-to-type mapping.
 * 3. Deterministic `options.fallbackType` (defaults to `"page"`).
 *
 * @param relativePath - Path relative to `contentDir` (POSIX or native separators).
 * @param options - Optional directory mapping, fallback type, and frontmatter override.
 * @returns The resolved classification result including type, rule source, and top-level directory.
 */
export function classifyContentPath<T extends string = ContentType>(
  relativePath: string,
  options?: ClassifyContentOptions<T>,
): ContentClassificationResult<T> {
  const directoryMap = buildNormalizedDirectoryMap(options);
  const fallbackType = (options?.fallbackType ?? DEFAULT_FALLBACK_CONTENT_TYPE) as T;
  const directory = extractTopLevelDirectory(relativePath);

  const allowedTypes = new Map<string, T>();
  for (const mappedType of directoryMap.values()) {
    allowedTypes.set(mappedType.toLowerCase(), mappedType);
  }
  allowedTypes.set(fallbackType.toLowerCase(), fallbackType);

  if (options?.frontmatterType !== undefined && options.frontmatterType !== null) {
    if (typeof options.frontmatterType !== "string") {
      throw new Error(`Invalid frontmatter content type: ${String(options.frontmatterType)}`);
    }

    const normalizedOverride = options.frontmatterType.trim().toLowerCase();
    if (normalizedOverride.length > 0) {
      const matched = allowedTypes.get(normalizedOverride);
      if (!matched) {
        throw new Error(`Invalid frontmatter content type: ${options.frontmatterType}`);
      }

      return {
        type: matched,
        source: "frontmatter",
        ...(directory !== undefined && { directory }),
      };
    }
  }

  if (directory !== undefined) {
    const mapped = directoryMap.get(directory.toLowerCase());
    if (mapped !== undefined) {
      return {
        type: mapped,
        source: "directory",
        directory,
      };
    }
  }

  return {
    type: fallbackType,
    source: "fallback",
    ...(directory !== undefined && { directory }),
  };
}

/**
 * Recursively discovers `.md` and `.markdown` files inside `options.contentDir`.
 *
 * Ignores hidden files/directories, `node_modules`, and any patterns provided
 * in `options.exclude`. Results are deduplicated and sorted deterministically
 * by `relativePath` using code-point order.
 *
 * @param options - Discovery options including the target `contentDir`.
 * @returns A deterministically sorted list of discovered Markdown files.
 * @throws If `options.contentDir` does not exist, cannot be accessed, or is not a directory.
 */
export async function discoverContentFiles(
  options: DiscoverContentOptions,
): Promise<DiscoveredFile[]> {
  const rootDir = path.resolve(options.contentDir);

  let stats;
  try {
    stats = await fs.stat(rootDir);
  } catch (error) {
    throw new Error(
      `Content directory does not exist or cannot be accessed: "${options.contentDir}"`,
      { cause: error },
    );
  }

  if (!stats.isDirectory()) {
    throw new Error(`Content path is not a directory: "${options.contentDir}"`);
  }

  const matches = await fg("**/*.{md,markdown}", {
    cwd: rootDir,
    onlyFiles: true,
    dot: false,
    unique: true,
    ignore: ["**/node_modules/**", ...(options.exclude ?? [])],
  });

  const files: DiscoveredFile[] = matches.map((entry) => {
    const relativePath = path.posix.normalize(entry.split(path.sep).join("/"));
    const absolutePath = path.resolve(rootDir, relativePath);

    return {
      absolutePath,
      relativePath,
    };
  });

  files.sort((a, b) =>
    a.relativePath < b.relativePath ? -1 : a.relativePath > b.relativePath ? 1 : 0,
  );

  return files;
}

/**
 * Discovers Markdown files in `options.contentDir` and classifies each file's content type
 * using directory mappings, optional frontmatter overrides, and a deterministic fallback.
 *
 * @param options - Discovery and classification options.
 * @returns A deterministically sorted list of classified Markdown files.
 */
export async function discoverClassifiedContentFiles<T extends string = ContentType>(
  options: DiscoverClassifiedContentOptions<T>,
): Promise<ClassifiedDiscoveredFile<T>[]> {
  const files = await discoverContentFiles(options);

  return files.map((file) => {
    const frontmatterType = options.getFrontmatterType?.(file);
    const classification = classifyContentPath(file.relativePath, {
      ...(options.directoryTypes !== undefined && { directoryTypes: options.directoryTypes }),
      ...(options.replaceDefaultMapping !== undefined && {
        replaceDefaultMapping: options.replaceDefaultMapping,
      }),
      ...(options.fallbackType !== undefined && { fallbackType: options.fallbackType }),
      ...(frontmatterType !== undefined && { frontmatterType }),
    });

    return {
      ...file,
      type: classification.type,
      classificationSource: classification.source,
      ...(classification.directory !== undefined && { directory: classification.directory }),
    };
  });
}

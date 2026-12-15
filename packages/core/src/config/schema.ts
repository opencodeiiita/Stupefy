import { DEFAULT_CONFIG_VALUES, type StupefyConfig } from "@stupefy/shared";
import { z } from "zod";
import { DEFAULT_CONFIG } from "./defaults.js";

/** A single field-level configuration validation failure. */
export interface ConfigValidationIssue {
  /** Dot/bracket path identifying the invalid field (e.g. `navigation[0].url`). */
  field: string;
  /** Human-readable explanation of why the field failed validation. */
  message: string;
}

/**
 * Error thrown by {@link validateConfig} when a Stupefy configuration object
 * fails schema validation.
 */
export class ConfigValidationError extends Error {
  /** Structured list of every field validation failure. */
  readonly issues: ReadonlyArray<ConfigValidationIssue>;

  constructor(issues: ReadonlyArray<ConfigValidationIssue>) {
    const details = issues.map((issue) => `- ${issue.field}: ${issue.message}`).join("\n");
    super(`Invalid Stupefy configuration:\n${details}`);
    this.name = "ConfigValidationError";
    this.issues = issues;
  }
}

function hasPathTraversal(rawPath: string): boolean {
  const segments = rawPath.split(/[\\/]+/);
  return segments.some((segment) => segment === "..");
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidNavigationUrl(value: string): boolean {
  if (value.startsWith("/") || value.startsWith("#")) {
    return !/\s/.test(value);
  }
  return isValidHttpUrl(value);
}

function createDirectorySchema(fieldName: string): z.ZodType<string> {
  return z
    .string({ error: `${fieldName} must be a string` })
    .trim()
    .min(1, `${fieldName} cannot be empty`)
    .refine((value) => !value.includes("\0"), {
      message: `${fieldName} cannot contain null bytes`,
    })
    .refine((value) => !hasPathTraversal(value), {
      message: `${fieldName} cannot contain ".." path traversal segments`,
    });
}

/** Zod schema for a single primary navigation link entry. */
export const navigationItemSchema = z.object({
  label: z.string({ error: "label must be a string" }).trim().min(1, "label cannot be empty"),
  url: z
    .string({ error: "url must be a string" })
    .trim()
    .min(1, "url cannot be empty")
    .refine(isValidNavigationUrl, {
      message: "url must be a relative path (starting with / or #) or a valid http(s) URL",
    }),
});

/**
 * Zod schema validating a {@link StupefyConfig} object and applying defaults
 * from {@link DEFAULT_CONFIG_VALUES}.
 */
export const stupefyConfigSchema = z.object({
  title: z
    .string({ error: "title is required and must be a non-empty string" })
    .trim()
    .min(1, "title cannot be empty"),
  description: z.string({ error: "description must be a string" }).optional(),
  url: z
    .string({ error: "url must be a string" })
    .trim()
    .refine(isValidHttpUrl, {
      message: "url must be a valid http(s) URL (e.g. https://example.com)",
    })
    .optional(),
  contentDir: createDirectorySchema("contentDir").default(DEFAULT_CONFIG_VALUES.contentDir),
  outputDir: createDirectorySchema("outputDir").default(DEFAULT_CONFIG_VALUES.outputDir),
  assetsDir: createDirectorySchema("assetsDir").default(DEFAULT_CONFIG_VALUES.assetsDir),
  theme: createDirectorySchema("theme").default(DEFAULT_CONFIG_VALUES.theme),
  postsPerPage: z
    .number({ error: "postsPerPage must be a number" })
    .int("postsPerPage must be a whole integer")
    .positive("postsPerPage must be a positive integer")
    .default(DEFAULT_CONFIG_VALUES.postsPerPage),
  includeDrafts: z
    .boolean({ error: "includeDrafts must be a boolean" })
    .default(DEFAULT_CONFIG.includeDrafts),
  navigation: z
    .array(navigationItemSchema, { error: "navigation must be an array of { label, url } items" })
    .optional(),
  themeConfig: z
    .record(z.string(), z.string({ error: "themeConfig values must be strings" }), {
      error: "themeConfig must be an object mapping string keys to string values",
    })
    .optional(),
});

function formatIssuePath(path: ReadonlyArray<PropertyKey>): string {
  if (path.length === 0) {
    return "config";
  }
  return path.reduce<string>((acc, segment) => {
    if (typeof segment === "number") {
      return `${acc}[${segment}]`;
    }
    const key = String(segment);
    return acc.length === 0 ? key : `${acc}.${key}`;
  }, "");
}

/**
 * Validates raw configuration input against {@link stupefyConfigSchema},
 * applying defaults and returning a strictly typed {@link StupefyConfig}.
 *
 * @throws {ConfigValidationError} When one or more fields fail validation.
 */
export function validateConfig(input: unknown): StupefyConfig {
  const result = stupefyConfigSchema.safeParse(input);

  if (!result.success) {
    const issues: ConfigValidationIssue[] = result.error.issues.map((issue) => ({
      field: formatIssuePath(issue.path),
      message: issue.message,
    }));
    throw new ConfigValidationError(issues);
  }

  const validated: StupefyConfig = result.data;
  return validated;
}

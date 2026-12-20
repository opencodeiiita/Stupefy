import type { ContentDocument, ContentType, CreateContentDocumentInput } from "../types/index.js";

/**
 * Removes whitespace from the beginning and end of a string.
 */
export function normalizeString(value: string): string {
  return value.trim();
}
/**
 * Normalizes and validates a content title.
 */
export function normalizeTitle(value: string): string {
  const title = normalizeString(value);

  if (!title) {
    throw new Error("Content title cannot be empty");
  }

  return title;
}
/**
 * Normalizes a string into a URL-friendly slug.
 */
export function normalizeSlug(value: string): string {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!slug) {
    throw new Error("Content slug cannot be empty");
  }

  return slug;
}

/**
 * Removes whitespace, empty values, and duplicate strings from an array.
 */
export function normalizeStringArray(values: string[]): string[] {
  return [...new Set(values.map(normalizeString).filter(Boolean))];
}

/**
 * Normalizes an optional string.
 * Returns undefined when the value is missing or empty.
 */
export function normalizeOptionalString(value?: string): string | undefined {
  const normalized = value?.trim();

  return normalized || undefined;
}

/**
 * Normalizes and validates a content ID.
 */
export function normalizeId(value: string): string {
  const id = normalizeString(value);

  if (!id) {
    throw new Error("Content ID cannot be empty");
  }

  return id;
}

/**
 * Validates and normalizes the content type.
 */
export function normalizeType(value: string): ContentType {
  const type = normalizeString(value).toLowerCase();

  if (type !== "post" && type !== "page") {
    throw new Error(`Invalid content type: ${value}`);
  }

  return type;
}

/**
 * Creates a new Date object and validates it.
 */
export function normalizeDate(value: Date): Date {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid publication date");
  }

  return date;
}

/**
 * Creates a normalized copy of an existing content document.
 * Preserves original metadata, Markdown, and generated content.
 */
export function normalizeContentDocument(document: ContentDocument): ContentDocument {
  const { layout, date, tags, categories, source, generated, ...rest } = document;
  const { sourcePath, metadata, ...restSource } = source;

  const normalizedLayout = normalizeOptionalString(layout);
  const normalizedSourcePath = normalizeOptionalString(sourcePath);

  return {
    ...rest,
    id: normalizeId(document.id),
    type: normalizeType(document.type),
    title: normalizeTitle(document.title),
    slug: normalizeSlug(document.slug),
    ...(date !== undefined && { date: normalizeDate(date) }),
    ...(tags !== undefined && { tags: normalizeStringArray(tags) }),
    ...(categories !== undefined && {
      categories: normalizeStringArray(categories),
    }),
    ...(normalizedLayout !== undefined && { layout: normalizedLayout }),
    source: {
      ...restSource,
      ...(normalizedSourcePath !== undefined && {
        sourcePath: normalizedSourcePath,
      }),
      metadata: { ...metadata },
    },
    generated: {
      ...generated,
      ...(generated.headings !== undefined && {
        headings: generated.headings.map((h) => ({ ...h })),
      }),
    },
  };
}

/**
 * Creates a normalized content document from extracted source data.
 * Documents are published by default and marked as drafts only when
 * the input explicitly sets draft to true.
 *
 * @param input - Extracted content data used to create the document.
 * @returns A new normalized content document with an empty generated-content object.
 */
export function createContentDocument(input: CreateContentDocumentInput): ContentDocument {
  return normalizeContentDocument({
    id: input.id,
    type: input.type,
    title: input.title,
    slug: input.slug,
    ...(input.date !== undefined && { date: input.date }),
    ...(input.tags !== undefined && { tags: input.tags }),
    ...(input.categories !== undefined && { categories: input.categories }),
    ...(input.layout !== undefined && { layout: input.layout }),
    source: {
      ...(input.sourcePath !== undefined && { sourcePath: input.sourcePath }),
      ...(input.rawMarkdown !== undefined && {
        rawMarkdown: input.rawMarkdown,
      }),
      content: input.content,
      metadata: input.metadata,
      status: input.draft === true ? "draft" : "published",
    },
    generated: {},
  });
}

/**
 * Checks whether a content document is a draft.
 *
 * @param document - Content document to check.
 * @returns True when the document has draft status.
 */
export function isDraft(document: ContentDocument): boolean {
  return document.source.status === "draft";
}

/**
 * Checks whether a content document is published.
 *
 * @param document - Content document to check.
 * @returns True when the document has published status.
 */
export function isPublished(document: ContentDocument): boolean {
  return document.source.status === "published";
}

/**
 * Determines whether a document should be included in a build.
 * Published documents are always included. Draft documents are included
 * only when the build configuration explicitly allows them.
 *
 * @param document - Content document to check.
 * @param includeDrafts - Whether draft documents should be included.
 * @returns True when the document should be included.
 */
export function shouldIncludeContent(document: ContentDocument, includeDrafts = false): boolean {
  return isPublished(document) || (isDraft(document) && includeDrafts);
}

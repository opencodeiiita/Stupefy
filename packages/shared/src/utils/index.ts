import type { ContentDocument, CreateContentDocumentInput } from "../types/index.js";

/**
 * Creates a normalized content document from extracted source data.
 *
 * Documents are published by default and marked as drafts only when
 * the input explicitly sets draft to true.
 *
 * @param input - Extracted content data used to create the document.
 * @returns A new content document with an empty generated-content object.
 */

export function createContentDocument(input: CreateContentDocumentInput): ContentDocument {
  return {
    id: input.id,
    type: input.type,
    title: input.title,
    slug: input.slug,
    date: input.date,
    tags: input.tags,
    categories: input.categories,
    layout: input.layout,
    source: {
      sourcePath: input.sourcePath,
      rawMarkdown: input.rawMarkdown,
      content: input.content,
      metadata: input.metadata,
      status: input.draft === true ? "draft" : "published",
    },
    generated: {},
  };
}

/**
 * Creates a normalized copy of an existing content document.
 * Copies the document and its source and generated objects while
 * preserving their existing values.
 * @param document - Content document to copy.
 * @returns A new content document with copied source and generated objects.
 */
export function normalizeContentDocument(document: ContentDocument): ContentDocument {
  return {
    ...document,
    source: {
      ...document.source,
    },
    generated: {
      ...document.generated,
    },
  };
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
 *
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

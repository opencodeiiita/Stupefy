import {
  normalizeContentDocument,
  normalizeOptionalString,
  shouldIncludeContent,
  type ContentDocument,
  type ContentType,
  type Theme,
} from "@stupefy/shared";
import { classifyContentPath, type ContentTypeMapping } from "./discovery.js";

/**
 * Options controlling whether draft content documents are included.
 */
export interface FilterDraftsOptions {
  /**
   * Explicitly include draft documents in any environment.
   * Defaults to `false`.
   */
  includeDrafts?: boolean;
  /**
   * Whether the current run is a development build or server.
   * Defaults to `false` (production mode).
   */
  isDev?: boolean;
  /**
   * Include draft documents when `isDev` is `true`.
   * Ignored in production mode. Defaults to `false`.
   */
  includeDraftsInDev?: boolean;
}

/**
 * Determines whether draft documents should be included based on the environment and options.
 *
 * - In production (`isDev` is `false` or omitted), returns `true` only when `includeDrafts === true`.
 * - In development (`isDev` is `true`), returns `true` when `includeDrafts === true` or `includeDraftsInDev === true`.
 *
 * @param options - Optional draft-filtering flags.
 * @returns `true` if drafts should be included; otherwise `false`.
 */
export function shouldIncludeDrafts(options?: FilterDraftsOptions): boolean {
  if (options?.isDev !== true) {
    return options?.includeDrafts === true;
  }

  return options.includeDrafts === true || options.includeDraftsInDev === true;
}

/**
 * Filters a list of content documents using `shouldIncludeContent` from `@stupefy/shared`.
 *
 * Preserves the original document order and does not mutate the input array.
 *
 * @param documents - Read-only array of content documents to filter.
 * @param options - Optional draft-filtering flags.
 * @returns A new array containing only the documents that should be included.
 */
export function filterDraftDocuments(
  documents: readonly ContentDocument[],
  options?: FilterDraftsOptions,
): ContentDocument[] {
  const includeDrafts = shouldIncludeDrafts(options);

  return documents.filter((doc) => shouldIncludeContent(doc, includeDrafts));
}

/** Options for sorting and listing articles. */
export interface ArticleSortOptions extends FilterDraftsOptions {
  order?: "asc" | "desc";
}

/**
 * Separated content collections matching `TemplateContext.collections` for posts and pages.
 */
export interface ContentCollections {
  /** Chronologically sorted post documents (pages are never included). */
  posts: ContentDocument[];
  /** Deterministically sorted static page documents. */
  pages: ContentDocument[];
}

/**
 * Options for classifying a `ContentDocument` and resolving its layout.
 */
export interface ClassifyDocumentOptions {
  /** Path relative to `contentDir` (falls back to `document.source.sourcePath`). */
  relativePath?: string;
  /**
   * Leading content directory prefix to strip from `document.source.sourcePath`
   * when `relativePath` is not provided. Defaults to `"content"`.
   */
  contentDir?: string;
  /** Custom directory-to-type mapping. */
  directoryTypes?: ContentTypeMapping<ContentType>;
  /** When `true`, uses only `directoryTypes` instead of merging with defaults. */
  replaceDefaultMapping?: boolean;
  /** Fallback type for files outside mapped directories. Defaults to `"page"`. */
  fallbackType?: ContentType;
  /** Optional theme providing `defaultLayouts` for post and page defaults. */
  theme?: Pick<Theme, "defaultLayouts">;
}

function stripContentDirPrefix(sourcePath: string, contentDir = "content"): string {
  const normalizedPath = sourcePath.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "");
  const normalizedDir = contentDir
    .replace(/\\/g, "/")
    .trim()
    .replace(/^\.\//, "")
    .replace(/^\/+|\/+$/g, "");

  if (normalizedDir && normalizedPath.toLowerCase().startsWith(`${normalizedDir.toLowerCase()}/`)) {
    return normalizedPath.slice(normalizedDir.length + 1);
  }

  return normalizedPath;
}

/** Compare strings independently of locale. */
function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Return a valid timestamp or null. */
function getTimestamp(date?: Date): number | null {
  if (!(date instanceof Date)) return null;

  const time = date.getTime();
  return Number.isFinite(time) ? time : null;
}

/**
 * Checks whether a content document is classified as a post.
 */
export function isPostDocument(document: ContentDocument): boolean {
  return document.type === "post";
}

/**
 * Checks whether a content document is classified as a page.
 */
export function isPageDocument(document: ContentDocument): boolean {
  return document.type === "page";
}

/**
 * Filters a list of documents to a single `ContentType` without mutating the input array.
 */
export function filterDocumentsByType(
  documents: readonly ContentDocument[],
  type: ContentType,
): ContentDocument[] {
  return documents.filter((doc) => doc.type === type);
}

/**
 * Resolves the layout name for a content document.
 *
 * Resolution order:
 * 1. Explicit `document.layout` override.
 * 2. Explicit `document.source.metadata.layout` string override.
 * 3. Theme default layout from `theme.defaultLayouts[document.type]`.
 *
 * @param document - Document whose layout should be resolved.
 * @param theme - Optional theme containing `defaultLayouts`.
 * @returns The resolved layout name, or `undefined` if neither override nor theme default exists.
 */
export function resolveDocumentLayout(
  document: Pick<ContentDocument, "type" | "layout" | "source">,
  theme?: Pick<Theme, "defaultLayouts">,
): string | undefined {
  const directLayout = normalizeOptionalString(document.layout);
  if (directLayout !== undefined) {
    return directLayout;
  }

  const metadataLayout =
    typeof document.source.metadata.layout === "string"
      ? normalizeOptionalString(document.source.metadata.layout)
      : undefined;
  if (metadataLayout !== undefined) {
    return metadataLayout;
  }

  return theme ? normalizeOptionalString(theme.defaultLayouts[document.type]) : undefined;
}

/**
 * Applies content classification and layout resolution to a `ContentDocument`,
 * preserving type-specific metadata (`date`, `tags`, `categories`) and carrying
 * `type` and `layout` through for rendering without coupling to `@stupefy/renderer`.
 *
 * @param document - Source content document.
 * @param options - Optional path, directory mapping, fallback, and theme defaults.
 * @returns A normalized copy of the document with resolved `type` and `layout`.
 */
export function classifyContentDocument(
  document: ContentDocument,
  options: ClassifyDocumentOptions = {},
): ContentDocument {
  const pathToClassify =
    options.relativePath ??
    (document.source.sourcePath !== undefined
      ? stripContentDirPrefix(document.source.sourcePath, options.contentDir)
      : undefined);
  const frontmatterType = document.source.metadata.type;

  const resolvedType: ContentType =
    pathToClassify !== undefined || frontmatterType !== undefined
      ? classifyContentPath(pathToClassify ?? "", {
          ...(options.directoryTypes !== undefined && { directoryTypes: options.directoryTypes }),
          ...(options.replaceDefaultMapping !== undefined && {
            replaceDefaultMapping: options.replaceDefaultMapping,
          }),
          ...(options.fallbackType !== undefined && { fallbackType: options.fallbackType }),
          ...(frontmatterType !== undefined && { frontmatterType }),
        }).type
      : document.type;

  const resolvedLayout = resolveDocumentLayout(
    {
      type: resolvedType,
      ...(document.layout !== undefined && { layout: document.layout }),
      source: document.source,
    },
    options.theme,
  );

  return normalizeContentDocument({
    ...document,
    type: resolvedType,
    ...(resolvedLayout !== undefined && { layout: resolvedLayout }),
  });
}

/** Sort documents without mutating the input array. */
export function sortDocumentsByDate(
  documents: readonly ContentDocument[],
  order: "asc" | "desc" = "desc",
): ContentDocument[] {
  return [...documents].sort((a, b) => {
    const dateA = getTimestamp(a.date);
    const dateB = getTimestamp(b.date);

    if (dateA === null && dateB !== null) return 1;
    if (dateA !== null && dateB === null) return -1;

    if (dateA !== null && dateB !== null && dateA !== dateB) {
      return order === "asc" ? dateA - dateB : dateB - dateA;
    }

    return compareText(a.slug, b.slug) || compareText(a.id, b.id);
  });
}

/**
 * Returns published post documents sorted chronologically by date (descending by default).
 * Static pages (`type: "page"`) are always excluded.
 */
export function getPublishedPosts(
  documents: readonly ContentDocument[],
  options: ArticleSortOptions = {},
): ContentDocument[] {
  const posts = filterDocumentsByType(filterDraftDocuments(documents, options), "post");
  return sortDocumentsByDate(posts, options.order);
}

/**
 * Returns published static page documents sorted deterministically by slug and id.
 * Posts (`type: "post"`) are always excluded.
 */
export function getPublishedPages(
  documents: readonly ContentDocument[],
  options: FilterDraftsOptions = {},
): ContentDocument[] {
  const pages = filterDocumentsByType(filterDraftDocuments(documents, options), "page");
  return [...pages].sort((a, b) => compareText(a.slug, b.slug) || compareText(a.id, b.id));
}

/**
 * Separates documents into `posts` (sorted chronologically) and `pages` (sorted deterministically),
 * excluding drafts by default and keeping pages out of post listings.
 */
export function separateContentCollections(
  documents: readonly ContentDocument[],
  options: ArticleSortOptions = {},
): ContentCollections {
  return {
    posts: getPublishedPosts(documents, options),
    pages: getPublishedPages(documents, options),
  };
}

/**
 * Groups documents by `ContentType`, separating posts and pages cleanly.
 */
export function groupDocumentsByType(
  documents: readonly ContentDocument[],
  options: ArticleSortOptions = {},
): Record<ContentType, ContentDocument[]> {
  const { posts, pages } = separateContentCollections(documents, options);
  return {
    post: posts,
    page: pages,
  };
}

/** Get sorted published articles (posts only), excluding drafts and pages by default. */
export function getPublishedArticles(
  documents: readonly ContentDocument[],
  options: ArticleSortOptions = {},
): ContentDocument[] {
  return getPublishedPosts(documents, options);
}

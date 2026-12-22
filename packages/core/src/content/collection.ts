import { shouldIncludeContent, type ContentDocument } from "@stupefy/shared";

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

/** Get sorted articles, excluding drafts by default. */
export function getPublishedArticles(
  documents: readonly ContentDocument[],
  options: ArticleSortOptions = {},
): ContentDocument[] {
  return sortDocumentsByDate(filterDraftDocuments(documents, options), options.order);
}

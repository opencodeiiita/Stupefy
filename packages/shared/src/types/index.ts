/** Top-level user configuration for a Stupefy static site. */
export interface StupefyConfig {
  /** Site title displayed in templates, RSS, and SEO metadata. */
  title: string;
  /** Optional site description. */
  description?: string;
  /** Canonical base URL (e.g. "https://example.com"). */
  url?: string;
  /** Directory containing Markdown content relative to the project root. */
  contentDir: string;
  /** Directory where built static files are written. */
  outputDir: string;
  /** Directory containing static assets (CSS, JS, images). */
  assetsDir: string;
  /** Active theme name or path. */
  theme: string;
  /** Number of articles per paginated listing page. */
  postsPerPage: number;
  /** Whether draft documents are included in builds. */
  includeDrafts?: boolean;
  /** Primary navigation menu items. */
  navigation?: Array<{ label: string; url: string }>;
  /** Custom theme variables exposed as CSS custom properties. */
  themeConfig?: Record<string, string>;
}

/** Identifies the kind of content document. */
export type ContentType = "post" | "page";
/** Describes whether a content document is a draft or published. */
export type PublicationStatus = "draft" | "published";
/**
 * Represents a heading extracted from a Markdown document.
 */
export interface ContentHeading {
  /** Heading depth, from 1 (highest level) to 6 (lowest level). */
  depth: number;
  /** Visible heading text. */
  text: string;
  /** URL-friendly identifier generated for the heading. */
  id: string;
}
/**Stores source data and metadata of the document */
/**
 * Contains original source content and metadata extracted from a document.
 */
export interface ContentSource {
  /** Path to the original source file, relative to the project root. */
  sourcePath?: string;
  /** Complete original Markdown document, including frontmatter. */
  rawMarkdown?: string;
  /** Markdown body after frontmatter has been extracted. */
  content: string;
  /** Metadata extracted from the document's frontmatter. */
  metadata: Record<string, unknown>;
  /** Publication status determined from the source document. */
  status: PublicationStatus;
}

/**
 * Contains output generated during the content processing pipeline.
 */
export interface GeneratedContent {
  /** Rendered HTML produced from the Markdown body. */
  html?: string;
  /** Public URL assigned to the generated document. */
  permalink?: string;
  /** Filesystem path where the generated output is written. */
  outputPath?: string;
  /** Headings extracted for table-of-contents generation. */
  headings?: ContentHeading[];
}

/** Normalized representation of a Markdown post or static page. */
export interface ContentDocument {
  /** Deterministic unique document identifier. */
  id: string;
  /** Content classification. */
  type: ContentType;
  /** Document title from frontmatter or fallback. */
  title: string;
  /** URL-safe slug. */
  slug: string;
  /** Publication date for chronological sorting and feeds. */
  date?: Date;
  /** Tags associated with the document. */
  tags?: string[];
  /** Categories associated with the document. */
  categories?: string[];
  /** Optional layout template override from frontmatter. */
  layout?: string;
  /** Original content and extracted source information. */
  source: ContentSource;
  /** Information generated during content processing. */
  generated: GeneratedContent;
}
/**
 * Input required to create a normalized content document.
 */
export interface CreateContentDocumentInput {
  /** Unique document identifier. */
  id: string;
  /** Content classification. */
  type: ContentType;
  /** Document title. */
  title: string;
  /** URL-safe slug supplied by the caller. */
  slug: string;
  /** Markdown body after frontmatter extraction. */
  content: string;
  /** Metadata extracted from the source document. */
  metadata: Record<string, unknown>;
  /** Whether the document is explicitly marked as a draft. */
  draft?: boolean;
  /** Original source file path. */
  sourcePath?: string;
  /** Complete original Markdown source. */
  rawMarkdown?: string;
  /** Publication date. */
  date?: Date;
  /** Associated tags. */
  tags?: string[];
  /** Associated categories. */
  categories?: string[];
  /** Layout template override. */
  layout?: string;
}

/**
 * Shared state passed across stages of a single SSG build run.
 */
export interface BuildContext {
  /** Absolute path to the project root. */
  rootDir: string;
  /** Validated configuration for this build. */
  config: StupefyConfig;
  /** Discovered and processed content documents. */
  documents: ContentDocument[];
  /** Whether this build is running in development/watch mode. */
  isDev: boolean;
  /** Build start timestamp in milliseconds. */
  startedAt: number;
}

/** Summary returned by the build orchestrator and consumed by the CLI. */
export interface BuildResult {
  /** Whether the build completed without fatal errors. */
  success: boolean;
  /** Total number of HTML pages generated. */
  pagesGenerated: number;
  /** Total number of static assets copied. */
  assetsCopied: number;
  /** Non-fatal warnings emitted during the build. */
  warnings: string[];
  /** Fatal or stage errors recorded during the build. */
  errors: string[];
  /** Total build duration in milliseconds. */
  duration: number;
}

/** Theme metadata and layout locations loaded from a theme directory. */
export interface Theme {
  /** Theme identifier. */
  name: string;
  /** Absolute path to the theme root directory. */
  rootDir: string;
  /** Absolute path to the layouts directory. */
  layoutsDir: string;
  /** Absolute path to the partials directory. */
  partialsDir: string;
  /** Optional path to theme static assets. */
  assetsDir?: string;
  /** Default layout filenames by page kind. */
  defaultLayouts: {
    home: string;
    post: string;
    page: string;
    notFound?: string;
  };
}

/** Context data supplied when rendering a content document's template. */
export interface TemplateContext {
  /** Global site metadata and navigation. */
  site: {
    title: string;
    description?: string;
    url?: string;
    navigation?: Array<{ label: string; url: string }>;
    themeConfig?: Record<string, string>;
  };
  /** Document currently being rendered. */
  page: ContentDocument;
  /** Rendered HTML body for the current document. */
  content: string;
  /** Published collections available to listing and navigation templates. */
  collections?: {
    posts: ContentDocument[];
    pages: ContentDocument[];
    tags: Record<string, ContentDocument[]>;
    categories: Record<string, ContentDocument[]>;
  };
}

/** Result returned by the Markdown processor. */
export interface MarkdownProcessResult {
  /** Rendered HTML string. */
  html: string;
  /** Extracted headings for table-of-contents generation. */
  headings?: ContentHeading[];
  /** Non-fatal processing warnings. */
  warnings: string[];
}

/** Contract implemented by @stupefy/markdown. */
export interface MarkdownProcessor {
  /** Parse Markdown and transform it into HTML. */
  process(markdown: string, sourcePath?: string): Promise<MarkdownProcessResult>;
}

/** Contract implemented by @stupefy/renderer. */
export interface Renderer {
  /** Render a layout template with the supplied template context. */
  renderPage(layout: string, context: TemplateContext): Promise<string>;
}

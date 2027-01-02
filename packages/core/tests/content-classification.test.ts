import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type {
  ContentDocument,
  ContentType,
  PublicationStatus,
  TemplateContext,
  Theme,
} from "@stupefy/shared";

import {
  classifyContentPath,
  DEFAULT_CONTENT_TYPE_MAPPING,
  DEFAULT_FALLBACK_CONTENT_TYPE,
  discoverClassifiedContentFiles,
  discoverContentFiles,
} from "../src/content/discovery.js";
import {
  classifyContentDocument,
  filterDocumentsByType,
  getPublishedArticles,
  getPublishedPages,
  getPublishedPosts,
  groupDocumentsByType,
  isPageDocument,
  isPostDocument,
  resolveDocumentLayout,
  separateContentCollections,
} from "../src/content/collection.js";

const tempDirs: string[] = [];

async function createTempDir(): Promise<string> {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), "stupefy-classification-"));
  tempDirs.push(directory);
  return directory;
}

afterEach(async () => {
  await Promise.all(
    tempDirs.map((directory) => fs.rm(directory, { recursive: true, force: true })),
  );
  tempDirs.length = 0;
});

const sampleTheme: Pick<Theme, "defaultLayouts"> = {
  defaultLayouts: {
    home: "home.njk",
    post: "post.njk",
    page: "page.njk",
    notFound: "404.njk",
  },
};

function makeDoc(
  overrides: Partial<ContentDocument> & {
    id: string;
    type?: ContentType;
    status?: PublicationStatus;
    sourcePath?: string;
    metadata?: Record<string, unknown>;
  },
): ContentDocument {
  const {
    id,
    type = "post",
    status = "published",
    sourcePath,
    metadata = {},
    title = id,
    slug = id,
    date,
    tags,
    categories,
    layout,
  } = overrides;

  return {
    id,
    type,
    title,
    slug,
    ...(date !== undefined && { date }),
    ...(tags !== undefined && { tags }),
    ...(categories !== undefined && { categories }),
    ...(layout !== undefined && { layout }),
    source: {
      ...(sourcePath !== undefined && { sourcePath }),
      content: `# ${title}`,
      metadata,
      status,
    },
    generated: {},
  };
}

describe("classifyContentPath", () => {
  it("classifies posts/ and pages/ files using default mapping", () => {
    expect(DEFAULT_CONTENT_TYPE_MAPPING).toEqual({ posts: "post", pages: "page" });
    expect(DEFAULT_FALLBACK_CONTENT_TYPE).toBe("page");

    expect(classifyContentPath("posts/hello-world.md")).toEqual({
      type: "post",
      source: "directory",
      directory: "posts",
    });

    expect(classifyContentPath("posts/2026/deep-dive.markdown")).toEqual({
      type: "post",
      source: "directory",
      directory: "posts",
    });

    expect(classifyContentPath("pages/about.md")).toEqual({
      type: "page",
      source: "directory",
      directory: "pages",
    });

    expect(classifyContentPath("pages\\legal\\privacy.md")).toEqual({
      type: "page",
      source: "directory",
      directory: "pages",
    });
  });

  it("handles files outside posts/ and pages/ deterministically with fallback", () => {
    expect(classifyContentPath("about.md")).toEqual({
      type: "page",
      source: "fallback",
    });

    expect(classifyContentPath("notes/idea.md")).toEqual({
      type: "page",
      source: "fallback",
      directory: "notes",
    });

    // A root file named posts.md is not inside a posts/ directory
    expect(classifyContentPath("posts.md")).toEqual({
      type: "page",
      source: "fallback",
    });

    expect(classifyContentPath("notes/idea.md", { fallbackType: "post" })).toEqual({
      type: "post",
      source: "fallback",
      directory: "notes",
    });
  });

  it("supports custom directory mappings and future collection types", () => {
    expect(
      classifyContentPath("articles/launch.md", {
        directoryTypes: { articles: "post" },
      }),
    ).toEqual({
      type: "post",
      source: "directory",
      directory: "articles",
    });

    // Default mappings still work when extending
    expect(
      classifyContentPath("pages/contact.md", {
        directoryTypes: { articles: "post" },
      }),
    ).toEqual({
      type: "page",
      source: "directory",
      directory: "pages",
    });

    // Extensible future collection types without changing @stupefy/shared
    type ExtendedType = ContentType | "note" | "doc";
    const result = classifyContentPath<ExtendedType>("notes/quick-thought.md", {
      directoryTypes: { notes: "note", docs: "doc" },
      fallbackType: "page",
    });

    expect(result).toEqual({
      type: "note",
      source: "directory",
      directory: "notes",
    });

    // Replacing defaults altogether
    expect(
      classifyContentPath("posts/legacy.md", {
        directoryTypes: { blog: "post" },
        replaceDefaultMapping: true,
        fallbackType: "page",
      }),
    ).toEqual({
      type: "page",
      source: "fallback",
      directory: "posts",
    });
  });

  it("gives explicit frontmatter type override precedence over directory and fallback", () => {
    expect(
      classifyContentPath("posts/pinned-about.md", {
        frontmatterType: "page",
      }),
    ).toEqual({
      type: "page",
      source: "frontmatter",
      directory: "posts",
    });

    expect(
      classifyContentPath("notes/announcement.md", {
        frontmatterType: "  POST  ",
      }),
    ).toEqual({
      type: "post",
      source: "frontmatter",
      directory: "notes",
    });

    // Empty frontmatter override falls through to directory/fallback
    expect(
      classifyContentPath("posts/normal.md", {
        frontmatterType: "   ",
      }),
    ).toEqual({
      type: "post",
      source: "directory",
      directory: "posts",
    });

    expect(() =>
      classifyContentPath("posts/bad.md", {
        frontmatterType: "unknown-type",
      }),
    ).toThrow(/Invalid frontmatter content type/);
  });
});

describe("discoverClassifiedContentFiles", () => {
  it("discovers and classifies posts, pages, and unmapped files while keeping discoverContentFiles intact", async () => {
    const contentDir = await createTempDir();

    await fs.mkdir(path.join(contentDir, "posts", "guides"), { recursive: true });
    await fs.mkdir(path.join(contentDir, "pages"), { recursive: true });
    await fs.mkdir(path.join(contentDir, "notes"), { recursive: true });

    await fs.writeFile(path.join(contentDir, "posts", "hello-world.md"), "# Hello");
    await fs.writeFile(path.join(contentDir, "posts", "guides", "setup.md"), "# Setup");
    await fs.writeFile(path.join(contentDir, "pages", "about.md"), "# About");
    await fs.writeFile(path.join(contentDir, "notes", "scratch.md"), "# Scratch");
    await fs.writeFile(path.join(contentDir, "index-note.md"), "# Root");

    const rawFiles = await discoverContentFiles({ contentDir });
    expect(rawFiles.map((f) => f.relativePath)).toEqual([
      "index-note.md",
      "notes/scratch.md",
      "pages/about.md",
      "posts/guides/setup.md",
      "posts/hello-world.md",
    ]);

    const classified = await discoverClassifiedContentFiles({
      contentDir,
      getFrontmatterType: (file) => (file.relativePath === "notes/scratch.md" ? "post" : undefined),
    });

    expect(
      classified.map((f) => ({
        relativePath: f.relativePath,
        type: f.type,
        source: f.classificationSource,
      })),
    ).toEqual([
      { relativePath: "index-note.md", type: "page", source: "fallback" },
      { relativePath: "notes/scratch.md", type: "post", source: "frontmatter" },
      { relativePath: "pages/about.md", type: "page", source: "directory" },
      { relativePath: "posts/guides/setup.md", type: "post", source: "directory" },
      { relativePath: "posts/hello-world.md", type: "post", source: "directory" },
    ]);
  });
});

describe("layout resolution and metadata preservation", () => {
  it("selects default post vs page layouts from Theme and respects frontmatter layout override", () => {
    const postDoc = makeDoc({ id: "p1", type: "post" });
    const pageDoc = makeDoc({ id: "pg1", type: "page" });
    const overrideDirect = makeDoc({ id: "p2", type: "post", layout: "custom-post.njk" });
    const overrideMeta = makeDoc({
      id: "pg2",
      type: "page",
      metadata: { layout: "landing.njk" },
    });

    expect(resolveDocumentLayout(postDoc, sampleTheme)).toBe("post.njk");
    expect(resolveDocumentLayout(pageDoc, sampleTheme)).toBe("page.njk");
    expect(resolveDocumentLayout(overrideDirect, sampleTheme)).toBe("custom-post.njk");
    expect(resolveDocumentLayout(overrideMeta, sampleTheme)).toBe("landing.njk");
    expect(resolveDocumentLayout(postDoc)).toBeUndefined();
  });

  it("preserves type-specific metadata and carries type and layout for TemplateContext", () => {
    const rawPost = makeDoc({
      id: "post-1",
      type: "page",
      sourcePath: "posts/release.md",
      date: new Date("2026-12-20T00:00:00Z"),
      tags: ["release", "core"],
      categories: ["engineering"],
      metadata: { author: "Pravin" },
    });

    const classifiedPost = classifyContentDocument(rawPost, { theme: sampleTheme });

    expect(classifiedPost.type).toBe("post");
    expect(classifiedPost.date).toEqual(new Date("2026-12-20T00:00:00Z"));
    expect(classifiedPost.tags).toEqual(["release", "core"]);
    expect(classifiedPost.categories).toEqual(["engineering"]);
    expect(classifiedPost.layout).toBe("post.njk");

    const rawPage = makeDoc({
      id: "page-1",
      type: "post",
      sourcePath: "content/pages/about.md",
      metadata: { layout: "wide-page.njk" },
    });

    const classifiedPage = classifyContentDocument(rawPage, { theme: sampleTheme });

    expect(classifiedPage.type).toBe("page");
    expect(classifiedPage.layout).toBe("wide-page.njk");

    const projectRelativePost = makeDoc({
      id: "post-2",
      type: "page",
      sourcePath: "content/posts/launch.md",
    });
    expect(classifyContentDocument(projectRelativePost, { theme: sampleTheme }).type).toBe("post");

    // Verify ContentDocument integrates directly with TemplateContext.page.type
    const context: TemplateContext = {
      site: { title: "Stupefy Site" },
      page: classifiedPost,
      content: "<p>Hello</p>",
    };
    expect(context.page.type).toBe("post");
  });
});

describe("collection separation", () => {
  const mixedDocuments: ContentDocument[] = [
    makeDoc({
      id: "about",
      type: "page",
      slug: "about",
      date: new Date("2026-12-25T00:00:00Z"),
    }),
    makeDoc({
      id: "older-post",
      type: "post",
      slug: "older-post",
      date: new Date("2026-12-10T00:00:00Z"),
      tags: ["news"],
    }),
    makeDoc({
      id: "newer-post",
      type: "post",
      slug: "newer-post",
      date: new Date("2026-12-20T00:00:00Z"),
      tags: ["release"],
    }),
    makeDoc({
      id: "draft-post",
      type: "post",
      slug: "draft-post",
      date: new Date("2026-12-22T00:00:00Z"),
      status: "draft",
    }),
    makeDoc({
      id: "contact",
      type: "page",
      slug: "contact",
    }),
    makeDoc({
      id: "draft-page",
      type: "page",
      slug: "draft-page",
      status: "draft",
    }),
  ];

  it("never includes pages in post or article listings", () => {
    const posts = getPublishedPosts(mixedDocuments);
    const articles = getPublishedArticles(mixedDocuments);

    expect(posts.map((d) => d.id)).toEqual(["newer-post", "older-post"]);
    expect(articles.map((d) => d.id)).toEqual(["newer-post", "older-post"]);
    expect(posts.every(isPostDocument)).toBe(true);
    expect(posts.some(isPageDocument)).toBe(false);
  });

  it("separates posts and pages cleanly with separateContentCollections and groupDocumentsByType", () => {
    const snapshot = [...mixedDocuments];
    const collections = separateContentCollections(mixedDocuments);

    expect(collections.posts.map((d) => d.id)).toEqual(["newer-post", "older-post"]);
    expect(collections.pages.map((d) => d.id)).toEqual(["about", "contact"]);
    expect(collections.pages.every(isPageDocument)).toBe(true);

    // Input array is not mutated
    expect(mixedDocuments).toEqual(snapshot);

    const grouped = groupDocumentsByType(mixedDocuments, {
      includeDrafts: true,
      order: "asc",
    });

    expect(grouped.post.map((d) => d.id)).toEqual(["older-post", "newer-post", "draft-post"]);
    expect(grouped.page.map((d) => d.id)).toEqual(["about", "contact", "draft-page"]);
  });

  it("filters published pages and supports filterDocumentsByType", () => {
    expect(getPublishedPages(mixedDocuments).map((d) => d.id)).toEqual(["about", "contact"]);
    expect(filterDocumentsByType(mixedDocuments, "page").map((d) => d.id)).toEqual([
      "about",
      "contact",
      "draft-page",
    ]);
  });
});

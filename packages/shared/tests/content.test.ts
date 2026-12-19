import { describe, expect, it } from "vitest";
import type { ContentDocument, BuildContext, TemplateContext } from "../src/index.js";

describe("@stupefy/shared content model", () => {
  const sampleDocument: ContentDocument = {
    id: "post-001",
    type: "post",
    title: "Learning TypeScript",
    slug: "learning-typescript",
    tags: ["typescript", "programming"],
    source: {
      sourcePath: "content/posts/typescript.md",
      rawMarkdown: "# Learning TypeScript",
      content: "# Learning TypeScript",
      metadata: { author: "Astinel" },
      status: "published",
    },
    generated: {
      html: "<h1>Learning TypeScript</h1>",
      permalink: "/posts/learning-typescript/",
      outputPath: "dist/posts/learning-typescript/index.html",
      headings: [{ depth: 1, text: "Learning TypeScript", id: "learning-typescript" }],
    },
  };

  it("accepts a valid content document", () => {
    expect(sampleDocument.source.status).toBe("published");
    expect(sampleDocument.generated.html).toContain("<h1>");
  });

  it("supports draft documents", () => {
    const draft: ContentDocument = {
      ...sampleDocument,
      source: {
        ...sampleDocument.source,
        status: "draft",
      },
    };

    expect(draft.source.status).toBe("draft");
  });

  it("allows optional document properties to be omitted", () => {
    const minimalDocument: ContentDocument = {
      id: "page-001",
      type: "page",
      title: "About",
      slug: "about",
      source: {
        content: "About us",
        metadata: {},
        status: "published",
      },
      generated: {},
    };

    expect(minimalDocument.date).toBeUndefined();
    expect(minimalDocument.generated.html).toBeUndefined();
  });

  it("uses the same content model in template context", () => {
    const context: TemplateContext = {
      site: { title: "My Website" },
      page: sampleDocument,
      content: "<h1>Learning TypeScript</h1>",
    };

    expect(context.page.id).toBe("post-001");
  });

  it("uses the same content model in build context", () => {
    const context: BuildContext = {
      rootDir: "/project",
      config: {
        title: "My Website",
        contentDir: "content",
        outputDir: "dist",
        assetsDir: "assets",
        theme: "default",
        postsPerPage: 10,
      },
      documents: [sampleDocument],
      isDev: false,
      startedAt: Date.now(),
    };

    expect(context.documents).toHaveLength(1);
  });
});

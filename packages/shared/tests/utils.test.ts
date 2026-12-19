import { describe, expect, it } from "vitest";
import {
  createContentDocument,
  normalizeContentDocument,
  isDraft,
  isPublished,
  shouldIncludeContent,
} from "../src/index.js";

describe("createContentDocument", () => {
  it("defaults documents to published", () => {
    const document = createContentDocument({
      id: "post-001",
      type: "post",
      title: "My Post",
      slug: "my-post",
      content: "Post content",
      metadata: {},
    });

    expect(document.source.status).toBe("published");
  });

  it("marks a document as draft only when draft is explicitly true", () => {
    const document = createContentDocument({
      id: "post-002",
      type: "post",
      title: "Unpublished Post",
      slug: "unpublished-post",
      content: "Draft content",
      metadata: {},
      draft: true,
    });

    expect(document.source.status).toBe("draft");
  });

  it("keeps a document published when draft is false", () => {
    const document = createContentDocument({
      id: "post-003",
      type: "post",
      title: "Published Post",
      slug: "published-post",
      content: "Published content",
      metadata: {},
      draft: false,
    });

    expect(document.source.status).toBe("published");
  });
});

describe("normalizeContentDocument", () => {
  it("preserves existing document data", () => {
    const document = createContentDocument({
      id: "post-004",
      type: "post",
      title: "Normalization",
      slug: "normalization",
      content: "# Normalization",
      metadata: { author: "Astinel" },
    });

    const normalized = normalizeContentDocument(document);

    expect(normalized).toEqual(document);
    expect(normalized).not.toBe(document);
  });

  it("preserves generated content", () => {
    const document = createContentDocument({
      id: "post-005",
      type: "post",
      title: "Generated Content",
      slug: "generated-content",
      content: "Hello",
      metadata: {},
    });

    document.generated.html = "<h1>Hello</h1>";
    document.generated.permalink = "/generated-content/";

    const normalized = normalizeContentDocument(document);

    expect(normalized.generated.html).toBe("<h1>Hello</h1>");
    expect(normalized.generated.permalink).toBe("/generated-content/");
  });
});

describe("publication status utilities", () => {
  it("identifies draft documents", () => {
    const document = createContentDocument({
      id: "post-006",
      type: "post",
      title: "Draft Post",
      slug: "draft-post",
      content: "Draft",
      metadata: {},
      draft: true,
    });

    expect(isDraft(document)).toBe(true);
    expect(isPublished(document)).toBe(false);
  });

  it("identifies published documents", () => {
    const document = createContentDocument({
      id: "post-007",
      type: "post",
      title: "Published Post",
      slug: "published-post",
      content: "Published",
      metadata: {},
    });

    expect(isDraft(document)).toBe(false);
    expect(isPublished(document)).toBe(true);
  });

  it("excludes drafts by default", () => {
    const document = createContentDocument({
      id: "post-008",
      type: "post",
      title: "Draft Post",
      slug: "draft-post",
      content: "Draft",
      metadata: {},
      draft: true,
    });

    expect(shouldIncludeContent(document)).toBe(false);
  });

  it("includes drafts when explicitly allowed", () => {
    const document = createContentDocument({
      id: "post-009",
      type: "post",
      title: "Draft Post",
      slug: "draft-post",
      content: "Draft",
      metadata: {},
      draft: true,
    });

    expect(shouldIncludeContent(document, true)).toBe(true);
  });

  it("always includes published documents", () => {
    const document = createContentDocument({
      id: "post-010",
      type: "post",
      title: "Published Post",
      slug: "published-post",
      content: "Published",
      metadata: {},
    });

    expect(shouldIncludeContent(document)).toBe(true);
    expect(shouldIncludeContent(document, false)).toBe(true);
  });
});

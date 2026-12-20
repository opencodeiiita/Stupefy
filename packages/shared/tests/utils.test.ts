import { describe, expect, it } from "vitest";
import {
  createContentDocument,
  normalizeContentDocument,
  normalizeDate,
  normalizeId,
  normalizeOptionalString,
  normalizeSlug,
  normalizeString,
  normalizeStringArray,
  normalizeTitle,
  normalizeType,
  isDraft,
  isPublished,
  shouldIncludeContent,
} from "../src/index.js";

describe("normalization helpers", () => {
  it("trims whitespace with normalizeString", () => {
    expect(normalizeString("  hello world  ")).toBe("hello world");
  });

  it("normalizes slugs including accents and punctuation", () => {
    expect(normalizeSlug("  Hello, World!  ")).toBe("hello-world");
    expect(normalizeSlug("Café & Résumé")).toBe("cafe-resume");
    expect(normalizeSlug("---multiple---dashes---")).toBe("multiple-dashes");
  });

  it("throws when normalizeSlug produces an empty slug", () => {
    expect(() => normalizeSlug("   ")).toThrow("Content slug cannot be empty");
    expect(() => normalizeSlug("!!!")).toThrow("Content slug cannot be empty");
  });

  it("trims, removes empty values, and deduplicates string arrays", () => {
    expect(normalizeStringArray([" ts ", "", "   ", "vitest", "ts", "vitest "])).toEqual([
      "ts",
      "vitest",
    ]);
  });

  it("returns undefined for missing or blank optional strings", () => {
    expect(normalizeOptionalString(undefined)).toBeUndefined();
    expect(normalizeOptionalString("")).toBeUndefined();
    expect(normalizeOptionalString("   ")).toBeUndefined();
    expect(normalizeOptionalString("  custom-layout  ")).toBe("custom-layout");
  });

  it("validates and trims content IDs", () => {
    expect(normalizeId("  post-001  ")).toBe("post-001");
    expect(() => normalizeId("   ")).toThrow("Content ID cannot be empty");
  });

  it("validates and trims content titles", () => {
    expect(normalizeTitle("  My Title  ")).toBe("My Title");
    expect(() => normalizeTitle("   ")).toThrow("Content title cannot be empty");
  });

  it("validates and lowercases content types", () => {
    expect(normalizeType("  POST  ")).toBe("post");
    expect(normalizeType("Page")).toBe("page");
    expect(() => normalizeType("article")).toThrow("Invalid content type: article");
  });

  it("clones valid dates and rejects invalid dates", () => {
    const original = new Date("2026-12-20T00:00:00.000Z");
    const normalized = normalizeDate(original);

    expect(normalized).toEqual(original);
    expect(normalized).not.toBe(original);
    expect(() => normalizeDate(new Date("not-a-date"))).toThrow("Invalid publication date");
  });
});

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

  it("normalizes fields on creation", () => {
    const document = createContentDocument({
      id: "  post-011  ",
      type: "post",
      title: "  My Normalized Post  ",
      slug: "  Café & TypeScript!  ",
      content: "Body",
      metadata: { author: "Astinel" },
      tags: [" ts ", "ts", ""],
      categories: [" dev ", "   "],
      layout: "  wide  ",
      sourcePath: "  content/posts/ts.md  ",
      date: new Date("2026-12-20T00:00:00.000Z"),
    });

    expect(document.id).toBe("post-011");
    expect(document.title).toBe("My Normalized Post");
    expect(document.slug).toBe("cafe-typescript");
    expect(document.tags).toEqual(["ts"]);
    expect(document.categories).toEqual(["dev"]);
    expect(document.layout).toBe("wide");
    expect(document.source.sourcePath).toBe("content/posts/ts.md");
    expect(document.date).toEqual(new Date("2026-12-20T00:00:00.000Z"));
  });

  it("omits blank optional fields instead of setting them to undefined", () => {
    const document = createContentDocument({
      id: "page-001",
      type: "page",
      title: "About",
      slug: "about",
      content: "About us",
      metadata: {},
      layout: "   ",
      sourcePath: "   ",
    });

    expect("layout" in document).toBe(false);
    expect("sourcePath" in document.source).toBe(false);
    expect("date" in document).toBe(false);
    expect("tags" in document).toBe(false);
    expect("categories" in document).toBe(false);
  });

  it("throws when required fields are empty or invalid", () => {
    expect(() =>
      createContentDocument({
        id: "   ",
        type: "post",
        title: "Valid Title",
        slug: "valid-slug",
        content: "Body",
        metadata: {},
      }),
    ).toThrow("Content ID cannot be empty");

    expect(() =>
      createContentDocument({
        id: "post-012",
        type: "post",
        title: "   ",
        slug: "valid-slug",
        content: "Body",
        metadata: {},
      }),
    ).toThrow("Content title cannot be empty");

    expect(() =>
      createContentDocument({
        id: "post-013",
        type: "post",
        title: "Valid Title",
        slug: "!!!",
        content: "Body",
        metadata: {},
      }),
    ).toThrow("Content slug cannot be empty");

    expect(() =>
      createContentDocument({
        id: "post-014",
        type: "post",
        title: "Valid Title",
        slug: "valid-slug",
        content: "Body",
        metadata: {},
        date: new Date("invalid"),
      }),
    ).toThrow("Invalid publication date");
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

  it("does not mutate the original document's nested objects or arrays", () => {
    const document = createContentDocument({
      id: "post-015",
      type: "post",
      title: "Immutability",
      slug: "immutability",
      content: "Body",
      metadata: { author: "Astinel" },
      tags: ["ts"],
      date: new Date("2026-12-20T00:00:00.000Z"),
    });

    document.generated.headings = [{ depth: 1, text: "Intro", id: "intro" }];

    const normalized = normalizeContentDocument(document);

    normalized.tags?.push("extra");
    normalized.source.metadata.author = "Changed";
    normalized.generated.headings![0].text = "Changed";
    normalized.date?.setFullYear(2000);

    expect(document.tags).toEqual(["ts"]);
    expect(document.source.metadata.author).toBe("Astinel");
    expect(document.generated.headings[0].text).toBe("Intro");
    expect(document.date?.getUTCFullYear()).toBe(2026);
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
    expect(shouldIncludeContent(document, true)).toBe(true);
  });
});

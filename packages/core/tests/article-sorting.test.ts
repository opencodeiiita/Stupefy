import { describe, expect, it } from "vitest";
import type { ContentDocument } from "@stupefy/shared";
import { getPublishedArticles, sortDocumentsByDate } from "../src/content/collection.js";

function article(
  id: string,
  date?: Date,
  status: "draft" | "published" = "published",
  slug = id,
): ContentDocument {
  return {
    id,
    type: "post",
    title: id,
    slug,
    ...(date === undefined ? {} : { date }),
    source: {
      content: "",
      metadata: {},
      status,
    },
    generated: {},
  };
}

describe("article sorting", () => {
  const documents = [
    article("older", new Date("2024-01-01")),
    article("newer", new Date("2025-01-01")),
    article("middle", new Date("2024-06-01")),
  ];

  it("sorts newest first by default", () => {
    expect(sortDocumentsByDate(documents).map((d) => d.id)).toEqual(["newer", "middle", "older"]);
  });

  it("sorts oldest first", () => {
    expect(sortDocumentsByDate(documents, "asc").map((d) => d.id)).toEqual([
      "older",
      "middle",
      "newer",
    ]);
  });

  it.each(["asc", "desc"] as const)("puts missing and invalid dates last in %s order", (order) => {
    const result = sortDocumentsByDate(
      [
        article("missing"),
        article("valid", new Date("2025-01-01")),
        article("invalid", new Date("invalid")),
      ],
      order,
    );

    expect(result.map((d) => d.id)).toEqual(["valid", "invalid", "missing"]);
  });

  it("breaks equal date ties by slug and id", () => {
    const date = new Date("2025-01-01");
    const result = sortDocumentsByDate([
      article("z", date, "published", "same"),
      article("a", date, "published", "same"),
      article("other", date, "published", "Alpha"),
    ]);

    expect(result.map((d) => d.id)).toEqual(["other", "a", "z"]);
  });

  it("breaks undated ties deterministically", () => {
    const result = sortDocumentsByDate([article("z"), article("a"), article("m")]);

    expect(result.map((d) => d.id)).toEqual(["a", "m", "z"]);
  });

  it("does not mutate the input array", () => {
    const input = Object.freeze([...documents]);
    const result = sortDocumentsByDate(input);

    expect(input.map((d) => d.id)).toEqual(["older", "newer", "middle"]);
    expect(result).not.toBe(input);
  });

  it("excludes drafts by default", () => {
    const result = getPublishedArticles([
      article("draft", new Date("2026-01-01"), "draft"),
      article("published", new Date("2025-01-01")),
    ]);

    expect(result.map((d) => d.id)).toEqual(["published"]);
  });

  it("includes drafts when requested", () => {
    const result = getPublishedArticles(
      [
        article("draft", new Date("2026-01-01"), "draft"),
        article("published", new Date("2025-01-01")),
      ],
      { includeDrafts: true },
    );

    expect(result.map((d) => d.id)).toEqual(["draft", "published"]);
  });
});

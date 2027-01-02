import { describe, expect, it } from "vitest";

import { createMarkdownProcessor, processMarkdown } from "../src/parser.js";

describe("createMarkdownProcessor", () => {
  const processor = createMarkdownProcessor();

  it("renders headings h1 through h6", async () => {
    const markdown = [
      "# Heading 1",
      "## Heading 2",
      "### Heading 3",
      "#### Heading 4",
      "##### Heading 5",
      "###### Heading 6",
    ].join("\n\n");

    const result = await processor.process(markdown);

    expect(result.warnings).toEqual([]);
    expect(result.html).toContain("<h1>Heading 1</h1>");
    expect(result.html).toContain("<h2>Heading 2</h2>");
    expect(result.html).toContain("<h3>Heading 3</h3>");
    expect(result.html).toContain("<h4>Heading 4</h4>");
    expect(result.html).toContain("<h5>Heading 5</h5>");
    expect(result.html).toContain("<h6>Heading 6</h6>");
  });

  it("renders paragraphs and inline formatting", async () => {
    const markdown = "This has **bold**, *italic*, `inline code`, and ~~deleted~~ text.";

    const result = await processor.process(markdown);

    expect(result.warnings).toEqual([]);
    expect(result.html).toContain("<p>");
    expect(result.html).toContain("<strong>bold</strong>");
    expect(result.html).toContain("<em>italic</em>");
    expect(result.html).toContain("<code>inline code</code>");
    expect(result.html).toContain("<del>deleted</del>");
  });

  it("renders nested ordered and unordered lists", async () => {
    const markdown = [
      "- Item 1",
      "  - Nested bullet",
      "- Item 2",
      "",
      "1. First",
      "   1. Nested numbered",
      "2. Second",
    ].join("\n");

    const result = await processor.process(markdown);

    expect(result.warnings).toEqual([]);
    expect(result.html).toContain("<ul>");
    expect(result.html).toContain("<li>Nested bullet</li>");
    expect(result.html).toContain("<ol>");
    expect(result.html).toContain("<li>Nested numbered</li>");
  });

  it("renders links, images, and blockquotes", async () => {
    const markdown = [
      "[Stupefy](https://example.com)",
      "",
      "![Alt text](https://example.com/image.png)",
      "",
      "> A quoted line",
    ].join("\n");

    const result = await processor.process(markdown);

    expect(result.warnings).toEqual([]);
    expect(result.html).toContain('<a href="https://example.com">Stupefy</a>');
    expect(result.html).toContain('<img src="https://example.com/image.png" alt="Alt text">');
    expect(result.html).toContain("<blockquote>");
    expect(result.html).toContain("<p>A quoted line</p>");
  });

  it("renders fenced and indented code blocks as <pre><code>", async () => {
    const markdown = ["```ts", "const x = 42;", "```", "", "    indented code"].join("\n");

    const result = await processor.process(markdown);

    expect(result.warnings).toEqual([]);
    expect(result.html).toContain('<pre><code class="language-ts">');
    expect(result.html).toContain("const x = 42;");
    expect(result.html).toContain("<pre><code>indented code");
  });

  it("renders GFM tables, task lists, strikethrough, and autolinks", async () => {
    const markdown = [
      "| Name | Role |",
      "| --- | --- |",
      "| Alice | Dev |",
      "",
      "- [x] Done",
      "- [ ] Todo",
      "",
      "~~old~~ https://example.com",
    ].join("\n");

    const result = await processor.process(markdown);

    expect(result.warnings).toEqual([]);
    expect(result.html).toContain("<table>");
    expect(result.html).toContain("<thead>");
    expect(result.html).toContain("<tbody>");
    expect(result.html).toContain("<th>Name</th>");
    expect(result.html).toContain("<td>Alice</td>");
    expect(result.html).toContain('type="checkbox"');
    expect(result.html).toContain("checked");
    expect(result.html).toContain("<del>old</del>");
    expect(result.html).toContain('<a href="https://example.com">https://example.com</a>');
  });

  it("handles raw HTML safely by default", async () => {
    const markdown = 'Hello <script>alert("xss")</script> <div>world</div>';

    const result = await processor.process(markdown);

    expect(result.warnings).toEqual([]);
    expect(result.html).not.toContain("<script>");
    expect(result.html).not.toContain("<div>");
  });

  it("passes raw HTML through when allowDangerousHtml is true", async () => {
    const unsafeProcessor = createMarkdownProcessor({
      allowDangerousHtml: true,
    });

    const result = await unsafeProcessor.process("<div>allowed</div>");

    expect(result.warnings).toEqual([]);
    expect(result.html).toContain("<div>allowed</div>");
  });

  it("returns empty html and no warnings for an empty string", async () => {
    const result = await processor.process("");

    expect(result).toEqual({
      html: "",
      warnings: [],
    });
  });

  it("rejects non-string input with a TypeError including sourcePath", async () => {
    await expect(processor.process(123 as unknown as string, "posts/bad.md")).rejects.toThrow(
      TypeError,
    );

    await expect(processor.process(123 as unknown as string, "posts/bad.md")).rejects.toThrow(
      "posts/bad.md",
    );
  });

  it("works via the processMarkdown convenience helper", async () => {
    const result = await processMarkdown("# Hello");

    expect(result.warnings).toEqual([]);
    expect(result.html).toBe("<h1>Hello</h1>");
  });
});

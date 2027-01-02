import type { MarkdownProcessor, MarkdownProcessResult } from "@stupefy/shared";
import rehypeStringify from "rehype-stringify";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";

/**
 * Configuration options for creating a Markdown processor.
 */
export interface MarkdownProcessorOptions {
  /**
   * Whether raw HTML embedded in Markdown is passed through to the output.
   * Defaults to `false` for safe rendering.
   */
  allowDangerousHtml?: boolean;
}

/**
 * Creates a `MarkdownProcessor` backed by a `unified` pipeline:
 * `remark-parse` -> `remark-gfm` -> `remark-rehype` -> `rehype-stringify`.
 *
 * @param options - Optional processor configuration.
 * @returns A `MarkdownProcessor` implementation matching `@stupefy/shared`.
 */
export function createMarkdownProcessor(options: MarkdownProcessorOptions = {}): MarkdownProcessor {
  const allowDangerousHtml = options.allowDangerousHtml ?? false;

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml })
    .use(rehypeStringify, { allowDangerousHtml });

  return {
    async process(markdown: string, sourcePath?: string): Promise<MarkdownProcessResult> {
      if (typeof markdown !== "string") {
        const location = sourcePath ? ` (${sourcePath})` : "";
        throw new TypeError(`Expected Markdown input to be a string${location}`);
      }

      try {
        const file = await processor.process(markdown);

        return {
          html: String(file),
          warnings: file.messages.map((message) => String(message)),
        };
      } catch (error) {
        const location = sourcePath ? ` in ${sourcePath}` : "";
        throw new Error(`Failed to process Markdown${location}`, {
          cause: error,
        });
      }
    },
  };
}

/**
 * Convenience helper to process a Markdown string into HTML using a default processor.
 *
 * @param markdown - Raw Markdown content.
 * @param sourcePath - Optional source file path for error reporting.
 * @param options - Optional processor configuration.
 * @returns The processed HTML and any non-fatal warnings.
 */
export async function processMarkdown(
  markdown: string,
  sourcePath?: string,
  options?: MarkdownProcessorOptions,
): Promise<MarkdownProcessResult> {
  return createMarkdownProcessor(options).process(markdown, sourcePath);
}

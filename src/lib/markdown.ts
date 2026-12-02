import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkRehype)
  .use(rehypeKatex, { throwOnError: false, strict: false })
  .use(rehypeStringify);

const cache = new Map<string, string>();

/** Render owner-authored Markdown (with $LaTeX$) to HTML at build time. */
export async function renderMarkdown(source: string): Promise<string> {
  if (!source) return "";
  const hit = cache.get(source);
  if (hit) return hit;
  const html = String(await processor.process(source));
  cache.set(source, html);
  return html;
}

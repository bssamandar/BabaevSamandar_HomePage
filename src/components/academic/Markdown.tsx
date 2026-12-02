import { renderMarkdown } from "@/lib/markdown";

/** Renders Markdown + LaTeX at build time (no client JavaScript). */
export async function Markdown({ source, className = "" }: { source: string; className?: string }) {
  if (!source) return null;
  const html = await renderMarkdown(source);
  return (
    <div
      className={`prose prose-academic prose-a:underline-offset-2 max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

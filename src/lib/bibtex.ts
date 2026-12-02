import type { Publication } from "@/types/content";

const typeMap: Record<Publication["type"], string> = {
  journal: "article",
  conference: "inproceedings",
  book: "book",
  monograph: "book",
  chapter: "incollection",
  preprint: "misc",
  software: "misc",
  other: "misc",
};

/** Returns the stored BibTeX or generates one from the structured fields. */
export function toBibtex(p: Publication): string {
  if (p.bibtex?.trim()) return p.bibtex.trim();
  const fields: [string, string | undefined][] = [
    ["title", p.title],
    ["author", p.authors.join(" and ")],
    [
      p.type === "conference" || p.type === "chapter" ? "booktitle" : "journal",
      p.type === "book" || p.type === "monograph" ? undefined : p.venue,
    ],
    ["publisher", p.publisher],
    ["volume", p.volume],
    ["number", p.issue],
    ["pages", p.pages?.replace(/[–—]/g, "--")],
    ["year", String(p.year)],
    ["doi", p.doi],
    ["url", p.url],
  ];
  const body = fields
    .filter(([, v]) => v)
    .map(([k, v]) => `  ${k} = {${v}}`)
    .join(",\n");
  return `@${typeMap[p.type]}{${p.id},\n${body}\n}`;
}

export const doiUrl = (doi: string) =>
  `https://doi.org/${doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "")}`;

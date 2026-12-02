import type { Publication } from "@/types/content";
import { profile, asset } from "@/lib/site";
import { doiUrl, toBibtex } from "@/lib/bibtex";
import { renderInline, renderMarkdown } from "@/lib/markdown";

export interface PublicationView {
  id: string;
  type: Publication["type"];
  title: string;
  titleHtml: string;
  authors: { name: string; me: boolean }[];
  year: number;
  venue: string;
  doi?: string;
  doiHref?: string;
  url?: string;
  pdf?: string;
  abstractHtml?: string;
  bibtex: string;
  keywords: string[];
  topics: string[];
  selected: boolean;
  indexing: string[];
  quartile?: string;
  draft: boolean;
  searchText: string;
}

const variants = profile.authorNameVariants.map((v) => v.toLowerCase());
const isMe = (name: string) => {
  const n = name.toLowerCase().trim();
  return variants.some((v) => n === v || n.includes(v));
};

export async function toView(p: Publication): Promise<PublicationView> {
  const venueParts = [
    p.venue,
    p.volume ? (p.issue ? `${p.volume}(${p.issue})` : p.volume) : undefined,
    p.pages,
    p.type === "book" || p.type === "monograph" ? p.publisher : undefined,
  ].filter(Boolean);
  return {
    id: p.id,
    type: p.type,
    title: p.title,
    titleHtml: await renderInline(p.title),
    authors: p.authors.map((name) => ({ name, me: isMe(name) })),
    year: p.year,
    venue: venueParts.join(", "),
    doi: p.doi,
    doiHref: p.doi ? doiUrl(p.doi) : undefined,
    url: p.url || undefined,
    pdf: p.pdf ? asset(p.pdf) : undefined,
    abstractHtml: p.abstract ? await renderMarkdown(p.abstract) : undefined,
    bibtex: toBibtex(p),
    keywords: p.keywords ?? [],
    topics: p.topics ?? [],
    selected: !!p.selected,
    indexing: p.indexing ?? [],
    quartile: p.quartile,
    draft: !!p.draft,
    searchText: [
      p.title,
      p.authors.join(" "),
      p.venue,
      p.publisher,
      p.doi,
      ...(p.keywords ?? []),
      String(p.year),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  };
}

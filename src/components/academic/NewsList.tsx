import Link from "next/link";
import type { Locale, NewsItem } from "@/types/content";
import { getDictionary } from "@/i18n/dictionaries";
import { href, tr } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { DraftBadge } from "./Basics";

export function NewsList({ items, locale }: { items: NewsItem[]; locale: Locale }) {
  const d = getDictionary(locale);
  return (
    <ul className="divide-line divide-y">
      {items.map((n) => {
        const link = n.url
          ? n.url
          : n.publication
            ? `${href(locale, "/publications")}#${n.publication}`
            : n.photoEvent
              ? href(locale, `/photos/${n.photoEvent}`)
              : n.project
                ? `${href(locale, "/projects")}#${n.project}`
                : undefined;
        return (
          <li
            key={n.id}
            id={`news-${n.id}`}
            className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4"
          >
            <time dateTime={n.date} className="text-muted text-sm tabular-nums">
              {formatDate(n.date, locale)}
            </time>
            <div>
              <span className="text-accent-soft mr-2 text-xs font-medium tracking-wide uppercase">
                {d.news.categories[n.category]}
              </span>
              {tr(n.text, locale)}
              <DraftBadge draft={n.draft} locale={locale} />
              {link ? (
                <>
                  {" "}
                  {/^https?:/.test(link) ? (
                    <a
                      href={link}
                      className="text-accent underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {d.common.readMore}
                    </a>
                  ) : (
                    <Link href={link} className="text-accent underline">
                      {d.common.readMore}
                    </Link>
                  )}
                </>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

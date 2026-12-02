import Image from "next/image";
import Link from "next/link";
import type { Locale, ResearchTopic as Topic } from "@/types/content";
import { getDictionary } from "@/i18n/dictionaries";
import { href, tr } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { publicationsById } from "@/lib/data";
import { Markdown } from "./Markdown";
import { DraftBadge, Tag } from "./Basics";

/** Reusable block for one research direction: summary, Markdown/LaTeX body, figure, links. */
export function ResearchTopic({ topic, locale }: { topic: Topic; locale: Locale }) {
  const d = getDictionary(locale);
  const related = publicationsById(topic.relatedPublications);
  return (
    <article id={topic.id} className="border-line scroll-mt-32 border-b py-6 last:border-0">
      <h3 className="text-lg font-semibold">
        {tr(topic.title, locale)}
        <DraftBadge draft={topic.draft} locale={locale} />
      </h3>
      <p className="text-muted mt-1">{tr(topic.summary, locale)}</p>
      {topic.body ? <Markdown source={tr(topic.body, locale)} className="mt-3" /> : null}
      {topic.image ? (
        <figure className="mt-4">
          <Image
            src={asset(topic.image.src)}
            alt={tr(topic.image.alt, locale)}
            width={960}
            height={540}
            className="border-line h-auto w-full max-w-2xl rounded border"
          />
          {topic.image.caption ? (
            <figcaption className="text-muted mt-1 text-sm">
              {tr(topic.image.caption, locale)}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
      {topic.keywords?.length ? (
        <p className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="sr-only">{d.research.keywords}:</span>
          {topic.keywords.map((k) => (
            <Tag key={k}>{k}</Tag>
          ))}
        </p>
      ) : null}
      {related.length ? (
        <div className="mt-3 text-sm">
          <p className="font-medium">{d.common.relatedPublications}</p>
          <ul className="list-disc pl-5">
            {related.map((p) => (
              <li key={p.id}>
                <Link
                  className="text-accent hover:underline"
                  href={`${href(locale, "/publications")}#${p.id}`}
                >
                  {p.title}
                </Link>{" "}
                ({p.year})
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getTalks } from "@/lib/data";
import { tr } from "@/lib/i18n";
import { formatRange, formatDate } from "@/lib/format";
import { DraftBadge, EmptyState, PageHeader, Section } from "@/components/academic/Basics";
import { ExtLink } from "@/components/academic/ExtLink";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/talks", { title: d.nav.talks, metaKey: "talks" });
}

export default async function TalksPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const talks = getTalks();
  const years = [...new Set(talks.map((t) => t.date.slice(0, 4)))];
  return (
    <>
      <PageHeader title={d.nav.talks} />
      {!talks.length ? <EmptyState locale={locale} /> : null}
      <div className="max-w-3xl">
        {years.map((y) => (
          <Section key={y} title={y} id={`y${y}`}>
            <ul className="divide-line divide-y">
              {talks
                .filter((t) => t.date.startsWith(y))
                .map((t) => (
                  <li key={t.id} id={t.id} className="py-3">
                    <p className="text-accent-soft text-xs font-medium tracking-wide uppercase">
                      {d.talks.categories[t.category]}
                    </p>
                    <p className="font-medium">
                      {tr(t.title, locale)}
                      <DraftBadge draft={t.draft} locale={locale} />
                    </p>
                    <p className="text-muted text-sm">
                      {tr(t.event, locale)}
                      {t.venue ? `, ${tr(t.venue, locale)}` : ""} ·{" "}
                      {t.endDate
                        ? formatRange(t.date, t.endDate, locale, "")
                        : formatDate(t.date, locale)}
                    </p>
                    {t.abstract ? (
                      <details className="mt-1 text-sm">
                        <summary className="text-accent cursor-pointer">{d.talks.abstract}</summary>
                        <p className="mt-1">{tr(t.abstract, locale)}</p>
                      </details>
                    ) : null}
                    <p className="mt-1 flex gap-4 text-sm">
                      {t.slides ? <ExtLink url={t.slides}>{d.talks.slides}</ExtLink> : null}
                      {t.url ? <ExtLink url={t.url}>{d.common.website}</ExtLink> : null}
                    </p>
                  </li>
                ))}
            </ul>
          </Section>
        ))}
      </div>
    </>
  );
}

import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getTalks } from "@/lib/data";
import { tr } from "@/lib/i18n";
import { formatRange, formatDate } from "@/lib/format";
import { DraftBadge, EmptyState, PageHeader, Section } from "@/components/academic/Basics";
import { ExtLink } from "@/components/academic/ExtLink";
import type { Talk } from "@/types/content";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/talks", { title: d.nav.talks, metaKey: "talks" });
}

export default async function TalksPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const talks = getTalks();
  const dated = talks.filter((t) => t.date);
  const regular = talks.filter((t) => !t.date);
  const years = [...new Set(dated.map((t) => t.date!.slice(0, 4)))];
  const groups: [string, string, Talk[]][] = [
    ...years.map((y): [string, string, Talk[]] => [
      `y${y}`,
      y,
      dated.filter((t) => t.date!.startsWith(y)),
    ]),
    ...(regular.length ? [["regular", d.talks.regular, regular] as [string, string, Talk[]]] : []),
  ];
  return (
    <>
      <PageHeader title={d.nav.talks} />
      {!talks.length ? <EmptyState locale={locale} /> : null}
      <div className="max-w-3xl">
        {groups.map(([id, heading, list]) => (
          <Section key={id} title={heading} id={id}>
            <ul className="divide-line divide-y">
              {list.map((t) => {
                const title = tr(t.title, locale);
                const when = t.date
                  ? t.endDate
                    ? formatRange(t.date, t.endDate, locale, "")
                    : formatDate(t.date, locale)
                  : "";
                const place = [tr(t.venue, locale), when].filter(Boolean).join(" · ");
                return (
                  <li key={t.id} id={t.id} className="py-3">
                    <p className="text-accent-soft text-xs font-medium tracking-wide uppercase">
                      {d.talks.categories[t.category]}
                    </p>
                    <p className="font-medium">
                      {title || tr(t.event, locale)}
                      <DraftBadge draft={t.draft} locale={locale} />
                    </p>
                    {title ? <p className="text-sm">{tr(t.event, locale)}</p> : null}
                    {place ? <p className="text-muted text-sm">{place}</p> : null}
                    {t.abstract ? (
                      <details className="mt-1 text-sm">
                        <summary className="text-accent cursor-pointer">{d.talks.abstract}</summary>
                        <p className="mt-1">{tr(t.abstract, locale)}</p>
                      </details>
                    ) : null}
                    {t.slides || t.url ? (
                      <p className="mt-1 flex gap-4 text-sm">
                        {t.slides ? <ExtLink url={t.slides}>{d.talks.slides}</ExtLink> : null}
                        {t.url ? <ExtLink url={t.url}>{d.common.website}</ExtLink> : null}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </Section>
        ))}
      </div>
    </>
  );
}

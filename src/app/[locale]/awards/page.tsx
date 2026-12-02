import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getAwards } from "@/lib/data";
import { tr } from "@/lib/i18n";
import { DraftBadge, EmptyState, PageHeader } from "@/components/academic/Basics";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/awards", { title: d.nav.awards, metaKey: "awards" });
}

export default async function AwardsPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const awards = getAwards();
  return (
    <>
      <PageHeader title={d.nav.awards} />
      {!awards.length ? <EmptyState locale={locale} /> : null}
      <ul className="divide-line max-w-3xl divide-y">
        {awards.map((a) => (
          <li key={a.id} id={a.id} className="grid gap-1 py-4 sm:grid-cols-[6rem_1fr] sm:gap-4">
            <span className="text-muted tabular-nums">{a.year ?? "—"}</span>
            <div>
              <p className="text-accent-soft text-xs font-medium tracking-wide uppercase">
                {d.awards.categories[a.category]}
              </p>
              <p className="font-medium">
                {tr(a.title, locale)}
                <DraftBadge draft={a.draft} locale={locale} />
              </p>
              <p className="text-muted text-sm">{tr(a.organization, locale)}</p>
              {a.description ? <p className="mt-1 text-sm">{tr(a.description, locale)}</p> : null}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

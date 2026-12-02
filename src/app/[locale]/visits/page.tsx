import Link from "next/link";
import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getPhotoEvents, getVisits, publicationsById } from "@/lib/data";
import { href, tr } from "@/lib/i18n";
import { formatRange } from "@/lib/format";
import { DraftBadge, EmptyState, PageHeader } from "@/components/academic/Basics";
import { ExtLink } from "@/components/academic/ExtLink";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/visits", { title: d.nav.visits, metaKey: "visits" });
}

export default async function VisitsPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const visits = getVisits();
  const events = getPhotoEvents();
  return (
    <>
      <PageHeader title={d.nav.visits} />
      {!visits.length ? <EmptyState locale={locale} /> : null}
      <div className="divide-line max-w-3xl space-y-0 divide-y">
        {visits.map((v) => {
          const place = [tr(v.city, locale), tr(v.country, locale)].filter(Boolean).join(", ");
          const period = formatRange(v.start, v.end, locale, d.common.present);
          const photos = events.filter((e) => v.photoEvents?.includes(e.slug));
          const pubs = publicationsById(v.relatedPublications);
          return (
            <article key={v.id} id={v.id} className="scroll-mt-32 py-5">
              <p className="text-accent-soft text-xs font-medium tracking-wide uppercase">
                {d.visits.types[v.type]}
              </p>
              <h2 className="text-xl font-semibold">
                {v.url ? (
                  <ExtLink url={v.url} className="hover:underline">
                    {tr(v.host, locale)}
                  </ExtLink>
                ) : (
                  tr(v.host, locale)
                )}
                <DraftBadge draft={v.draft} locale={locale} />
              </h2>
              <p className="text-muted">{[place, period].filter(Boolean).join(" · ")}</p>
              <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[11rem_1fr]">
                {v.department ? (
                  <>
                    <dt className="text-muted">{d.visits.department}</dt>
                    <dd>{tr(v.department, locale)}</dd>
                  </>
                ) : null}
                {v.purpose ? (
                  <>
                    <dt className="text-muted">{d.visits.purpose}</dt>
                    <dd>{tr(v.purpose, locale)}</dd>
                  </>
                ) : null}
                {v.activities ? (
                  <>
                    <dt className="text-muted">{d.visits.activities}</dt>
                    <dd>{tr(v.activities, locale)}</dd>
                  </>
                ) : null}
                {v.outcomes ? (
                  <>
                    <dt className="text-muted">{d.visits.outcomes}</dt>
                    <dd>{tr(v.outcomes, locale)}</dd>
                  </>
                ) : null}
              </dl>
              {photos.length ? (
                <p className="mt-2 text-sm">
                  {d.common.relatedPhotos}:{" "}
                  {photos.map((e, i) => (
                    <span key={e.slug}>
                      {i ? ", " : ""}
                      <Link
                        className="text-accent underline"
                        href={href(locale, `/photos/${e.slug}`)}
                      >
                        {tr(e.title, locale)}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
              {pubs.length ? (
                <p className="mt-1 text-sm">
                  {d.common.relatedPublications}:{" "}
                  {pubs.map((p, i) => (
                    <span key={p.id}>
                      {i ? ", " : ""}
                      <Link
                        className="text-accent underline"
                        href={`${href(locale, "/publications")}#${p.id}`}
                      >
                        {p.title}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>
    </>
  );
}

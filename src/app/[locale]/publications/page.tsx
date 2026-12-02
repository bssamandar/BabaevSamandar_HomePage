import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getPublications, getResearch } from "@/lib/data";
import { tr } from "@/lib/i18n";
import { absoluteUrl, profile } from "@/lib/site";
import { doiUrl } from "@/lib/bibtex";
import { EmptyState, PageHeader } from "@/components/academic/Basics";
import { PublicationBrowser } from "@/components/academic/PublicationBrowser";
import { toView } from "@/components/academic/publication-model";
import { JsonLd } from "@/components/academic/JsonLd";
import { href } from "@/lib/i18n";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/publications", {
    title: d.nav.publications,
    metaKey: "publications",
  });
}

export default async function PublicationsPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const pubs = getPublications();
  const views = await Promise.all(pubs.map((p) => toView(p)));
  const topicLabels = Object.fromEntries(
    [...getResearch().directions, ...getResearch().completed].map((t) => [
      t.id,
      tr(t.title, locale),
    ]),
  );
  const counts = Object.entries(
    pubs.reduce<Record<string, number>>(
      (acc, p) => ({ ...acc, [p.type]: (acc[p.type] ?? 0) + 1 }),
      {},
    ),
  );

  return (
    <>
      <PageHeader
        title={d.nav.publications}
        intro={
          pubs.length ? (
            <p>
              {d.pubs.total}: <strong className="text-ink">{pubs.length}</strong>
              {counts.map(([type, n]) => (
                <span key={type}>
                  {" · "}
                  {d.pubs.types[type as keyof typeof d.pubs.types]}: {n}
                </span>
              ))}
            </p>
          ) : undefined
        }
      />
      {pubs.length ? (
        <>
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "ItemList",
              url: absoluteUrl(href(locale, "/publications")),
              itemListElement: pubs.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "ScholarlyArticle",
                  headline: p.title,
                  author: p.authors.map((name) => ({ "@type": "Person", name })),
                  datePublished: String(p.year),
                  isPartOf: p.venue ? { "@type": "Periodical", name: p.venue } : undefined,
                  sameAs: p.doi ? doiUrl(p.doi) : p.url,
                  keywords: p.keywords?.join(", "),
                },
              })),
            }}
          />
          <PublicationBrowser
            pubs={views}
            topicLabels={topicLabels}
            labels={{ ...d.pubs, draft: d.common.draft }}
          />
        </>
      ) : (
        <EmptyState locale={locale} showProfiles />
      )}
      <p className="text-muted mt-8 text-sm">
        {profile.identifiers.orcid ? <>ORCID: {profile.identifiers.orcid}</> : null}
        {profile.identifiers.scopusAuthorId ? (
          <> · Scopus Author ID: {profile.identifiers.scopusAuthorId}</>
        ) : null}
      </p>
    </>
  );
}

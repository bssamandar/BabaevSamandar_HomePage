import Link from "next/link";
import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { profile, site, absoluteUrl, asset } from "@/lib/site";
import { href, tr } from "@/lib/i18n";
import { getNews, getPublications, getPhotoEvents } from "@/lib/data";
import { ProfileSidebar } from "@/components/layout/ProfileSidebar";
import { Markdown } from "@/components/academic/Markdown";
import { NewsList } from "@/components/academic/NewsList";
import { Section } from "@/components/academic/Basics";
import { PublicationItem } from "@/components/academic/PublicationItem";
import { toView } from "@/components/academic/publication-model";
import { JsonLd } from "@/components/academic/JsonLd";
import { ProfileLinks } from "@/components/academic/ProfileLinks";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await resolveLocale(params);
  return pageMetadata(locale, "/", {});
}

export default async function HomePage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const news = getNews().slice(0, site.homepageNewsCount);
  const selected = await Promise.all(
    getPublications()
      .filter((p) => p.selected)
      .slice(0, 5)
      .map((p) => toView(p)),
  );
  const recentEvents = getPhotoEvents().slice(0, 3);
  const sameAs = Object.entries(profile.links)
    .filter(([k, v]) => v && k !== "email")
    .map(([, v]) => v);

  return (
    <div className="grid gap-10 lg:grid-cols-[17rem_1fr] lg:gap-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: tr(profile.name, "en"),
          alternateName: tr(profile.name, "ru"),
          jobTitle: tr(profile.position, "en"),
          description: tr(profile.shortBio, "en"),
          url: absoluteUrl(href("en", "/")),
          image: profile.photo ? absoluteUrl(profile.photo) : undefined,
          worksFor: { "@type": "CollegeOrUniversity", name: tr(profile.institution, "en") },
          hasCredential: tr(profile.degree, "en"),
          knowsAbout: profile.researchInterests.map((i) => tr(i, "en")),
          identifier: profile.identifiers.orcid
            ? { "@type": "PropertyValue", propertyID: "ORCID", value: profile.identifiers.orcid }
            : undefined,
          sameAs,
        }}
      />
      <ProfileSidebar locale={locale} />

      <div className="min-w-0">
        <Section title={d.home.about} id="about">
          <Markdown source={tr(profile.shortBio, locale)} />
          <p className="mt-3">
            <Link href={href(locale, "/biography")} className="text-accent underline">
              {d.common.readMore}
            </Link>
          </p>
        </Section>

        <Section title={d.home.researchInterests} id="interests">
          <ul className="grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
            {profile.researchInterests.map((item, i) => (
              <li key={i} className="flex gap-2">
                <span aria-hidden className="bg-accent mt-2.5 h-1 w-1 shrink-0 rounded-full" />
                {tr(item, locale)}
              </li>
            ))}
          </ul>
        </Section>

        {profile.highlights?.length ? (
          <Section title={d.home.highlights} id="highlights">
            <ul className="list-disc space-y-1 pl-5">
              {profile.highlights.map((h, i) => (
                <li key={i}>{tr(h, locale)}</li>
              ))}
            </ul>
          </Section>
        ) : null}

        {news.length ? (
          <Section title={d.home.recentNews} id="news">
            <NewsList items={news} locale={locale} />
            <p className="mt-3">
              <Link href={href(locale, "/news")} className="text-accent underline">
                {d.common.allNews}
              </Link>
            </p>
          </Section>
        ) : null}

        <Section title={d.home.selectedPublications} id="selected-publications">
          {selected.length ? (
            <div className="divide-line divide-y">
              {selected.map((p) => (
                <PublicationItem key={p.id} pub={p} labels={{ ...d.pubs, draft: d.common.draft }} />
              ))}
            </div>
          ) : (
            <div className="text-muted">
              <p className="mb-2">{d.common.seeProfiles}</p>
              <ProfileLinks locale={locale} compact />
            </div>
          )}
          <p className="mt-3">
            <Link href={href(locale, "/publications")} className="text-accent underline">
              {d.common.allPublications}
            </Link>
          </p>
        </Section>

        {recentEvents.length ? (
          <Section title={d.nav.photos} id="photos">
            <ul className="grid gap-4 sm:grid-cols-3">
              {recentEvents.map((e) => (
                <li key={e.slug}>
                  <Link href={href(locale, `/photos/${e.slug}`)} className="group block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset(e.cover)}
                      alt=""
                      loading="lazy"
                      className="border-line aspect-[3/2] w-full rounded border object-cover"
                    />
                    <span className="group-hover:text-accent mt-1 block text-sm group-hover:underline">
                      {tr(e.title, locale)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getPhotoEvents } from "@/lib/data";
import { href, tr } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { formatDate, formatRange } from "@/lib/format";
import { EmptyState, PageHeader } from "@/components/academic/Basics";
import { PhotoArchive } from "@/components/gallery/PhotoArchive";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/photos", { title: d.nav.photos, metaKey: "photos" });
}

export default async function PhotosPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const events = getPhotoEvents().map((e) => ({
    slug: e.slug,
    href: href(locale, `/photos/${e.slug}`),
    title: tr(e.title, locale),
    year: e.year,
    date: e.date,
    dateLabel: e.endDate ? formatRange(e.date, e.endDate, locale, "") : formatDate(e.date, locale),
    location: tr(e.location, locale),
    category: e.category,
    categoryLabel: d.photos.categories[e.category],
    description: tr(e.description, locale),
    cover: asset(e.cover || e.images[0]?.src),
    coverAlt: tr(e.title, locale),
    count: e.images.length,
    draft: !!e.draft,
  }));
  return (
    <>
      <PageHeader title={d.nav.photos} intro={<p>{d.photos.intro}</p>} />
      {events.length ? (
        <PhotoArchive
          events={events}
          categoryLabels={d.photos.categories}
          labels={{ ...d.photos, draft: d.common.draft }}
        />
      ) : (
        <EmptyState locale={locale} />
      )}
    </>
  );
}

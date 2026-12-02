import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin } from "lucide-react";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { getPhotoEvent, getPhotoEvents, getVisits } from "@/lib/data";
import { href, tr } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { formatDate, formatRange } from "@/lib/format";
import { DraftBadge } from "@/components/academic/Basics";
import { Markdown } from "@/components/academic/Markdown";
import { ExtLink } from "@/components/academic/ExtLink";
import { PhotoGallery } from "@/components/gallery/PhotoGallery";

type Params = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  const events = getPhotoEvents();
  // Static export needs at least one path; "_" renders a not-found page when there are no events.
  const slugs = events.length ? events.map((e) => e.slug) : ["_"];
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

async function load(params: Params["params"]) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const event = getPhotoEvent(slug);
  if (!event) notFound();
  return { locale, event, d: getDictionary(locale) };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, event, d } = await load(params);
  return pageMetadata(locale, `/photos/${event.slug}`, {
    title: `${tr(event.title, locale)} — ${d.nav.photos}`,
    description: tr(event.description, locale),
    image: event.cover,
  });
}

export default async function PhotoEventPage({ params }: Params) {
  const { locale, event, d } = await load(params);
  const visits = getVisits().filter((v) => v.photoEvents?.includes(event.slug));
  const date = event.endDate
    ? formatRange(event.date, event.endDate, locale, "")
    : formatDate(event.date, locale);
  const place = [tr(event.institution, locale), tr(event.location, locale)]
    .filter(Boolean)
    .join(", ");
  return (
    <article>
      <Link
        href={href(locale, "/photos")}
        className="no-print text-accent inline-flex items-center gap-1 text-sm hover:underline"
      >
        <ArrowLeft size={14} aria-hidden /> {d.nav.photos}
      </Link>
      <header className="border-line mt-4 mb-8 border-b pb-6">
        <p className="text-accent-soft text-xs font-medium tracking-wide uppercase">
          {d.photos.categories[event.category]}
        </p>
        <h1 className="mt-1 text-3xl font-semibold">
          {tr(event.title, locale)}
          <DraftBadge draft={event.draft} locale={locale} />
        </h1>
        <p className="text-muted mt-2 flex flex-wrap items-center gap-x-3">
          <time dateTime={event.date}>{date}</time>
          {place ? (
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} aria-hidden /> {place}
            </span>
          ) : null}
        </p>
        <p className="mt-3 max-w-3xl">{tr(event.description, locale)}</p>
        {event.details ? (
          <Markdown source={tr(event.details, locale)} className="mt-3 max-w-3xl" />
        ) : null}
      </header>
      <PhotoGallery
        photos={event.images.map((img) => ({
          src: asset(img.src),
          alt: tr(img.alt, locale),
          caption: tr(img.caption, locale),
          width: img.width,
          height: img.height,
        }))}
        labels={d.photos}
      />
      {event.links?.length || visits.length ? (
        <div className="mt-8 text-sm">
          <h2 className="mb-2 font-sans text-base font-semibold">{d.common.links}</h2>
          <ul className="list-disc pl-5">
            {visits.map((v) => (
              <li key={v.id}>
                <Link className="text-accent underline" href={`${href(locale, "/visits")}#${v.id}`}>
                  {tr(v.host, locale)}
                </Link>
              </li>
            ))}
            {event.links?.map((l, i) => (
              <li key={i}>
                <ExtLink url={l.url}>{tr(l.label, locale)}</ExtLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

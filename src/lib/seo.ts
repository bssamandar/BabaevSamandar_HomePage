import type { Metadata } from "next";
import type { Locale } from "@/types/content";
import { locales, localeNames, defaultLocale } from "@/i18n/config";
import { getDictionary, format } from "@/i18n/dictionaries";
import { absoluteUrl, asset, profile, siteUrl } from "@/lib/site";
import { href, tr } from "@/lib/i18n";

type MetaKey = keyof ReturnType<typeof getDictionary>["meta"];

export function nameFor(locale: Locale) {
  return tr(profile.name, locale);
}

/** Builds title, description, canonical, hreflang alternates and Open Graph for a page. */
export function pageMetadata(
  locale: Locale,
  path: string,
  opts: { title?: string; metaKey?: MetaKey; description?: string; image?: string },
): Metadata {
  const dict = getDictionary(locale);
  const name = nameFor(locale);
  const description =
    opts.description ??
    format(dict.meta[opts.metaKey ?? "homeDescription"], {
      name,
      position: tr(profile.position, locale),
      institution: tr(profile.institution, locale),
      field: tr(profile.researchField, locale),
    });
  const title = opts.title
    ? `${opts.title} | ${name}`
    : `${name} — ${tr(profile.researchField, locale)}`;
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeNames[l].htmlLang] = absoluteUrl(href(l, path));
  languages["x-default"] = absoluteUrl(href(defaultLocale, path));
  const url = absoluteUrl(href(locale, path));
  const image = opts.image || profile.photo || "/images/og-default.png";
  return {
    metadataBase: new URL(siteUrl),
    title: { absolute: title },
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: path === "/" ? "profile" : "website",
      url,
      title,
      description,
      siteName: name,
      locale: localeNames[locale].ogLocale,
      images: [{ url: absoluteUrl(image), alt: name }],
    },
    twitter: { card: "summary", title, description, images: [absoluteUrl(image)] },
    icons: { icon: asset("/favicon.svg") },
  };
}

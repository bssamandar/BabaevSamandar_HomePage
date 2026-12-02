import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { absoluteUrl, site } from "@/lib/site";
import { href } from "@/lib/i18n";
import { getPhotoEvents } from "@/lib/data";

export const dynamic = "force-static";

const pages = [
  "/",
  "/biography",
  "/research",
  "/publications",
  "/teaching",
  "/students",
  "/projects",
  "/talks",
  "/awards",
  "/visits",
  "/photos",
  "/cv",
  "/contact",
  "/news",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...pages, ...getPhotoEvents().map((e) => `/photos/${e.slug}`)];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: absoluteUrl(href(locale, path)),
      lastModified: site.lastUpdated,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, absoluteUrl(href(l, path))])),
      },
    })),
  );
}

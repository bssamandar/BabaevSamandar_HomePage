import siteJson from "@/data/site.json";
import profileJson from "@/data/profile.json";
import navigationJson from "@/data/navigation.json";
import type { NavEntry, Profile, SiteConfig } from "@/types/content";

export const site = siteJson as SiteConfig;
export const profile = profileJson as Profile;
export const navigation = (navigationJson as { items: NavEntry[] }).items;

/** Base path for GitHub project sites (e.g. "/repo"); empty for Vercel and user sites. */
export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

/** Canonical site origin. NEXT_PUBLIC_SITE_URL overrides site.json. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || site.siteUrl).replace(/\/$/, "");

/** Prefix a /public asset path with the base path. External URLs are returned unchanged. */
export function asset(path: string | undefined): string {
  if (!path) return "";
  if (/^(https?:|mailto:|data:)/.test(path)) return path;
  return `${basePath}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Absolute URL for canonical links, sitemap and structured data. */
export function absoluteUrl(path: string): string {
  return `${siteUrl}${basePath}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Draft entries (`"draft": true`) are shown only during local development
 * (`npm run dev`) or when NEXT_PUBLIC_SHOW_DRAFTS=true, never on the live site.
 */
export const showDrafts =
  process.env.NEXT_PUBLIC_SHOW_DRAFTS === "true" || process.env.NODE_ENV === "development";

export function visible<T extends { draft?: boolean }>(items: T[] | undefined): T[] {
  return (items ?? []).filter((item) => showDrafts || !item.draft);
}

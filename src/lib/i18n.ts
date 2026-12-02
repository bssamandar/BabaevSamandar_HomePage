import type { Locale, LocalizedText } from "@/types/content";
import { defaultLocale } from "@/i18n/config";

/** Resolve a translatable value for a locale, falling back to English. */
export function tr(value: LocalizedText | undefined | null, locale: Locale): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return value[locale] || value[defaultLocale] || Object.values(value).find(Boolean) || "";
}

/** Build a locale-prefixed internal path, e.g. href("uz", "/research") -> "/uz/research/". */
export function href(locale: Locale, path: string): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

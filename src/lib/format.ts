import type { Locale } from "@/types/content";

const intlLocale: Record<Locale, string> = { en: "en-GB", uz: "uz-Latn-UZ", ru: "ru-RU" };

/** Formats "YYYY", "YYYY-MM" or "YYYY-MM-DD" for display. */
export function formatDate(value: string | undefined, locale: Locale): string {
  if (!value) return "";
  const parts = value.split("-").map(Number);
  const [y, m, d] = parts;
  if (!y) return value;
  if (!m) return String(y);
  const date = new Date(Date.UTC(y, m - 1, d || 1));
  const opts: Intl.DateTimeFormatOptions = d
    ? { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }
    : { year: "numeric", month: "short", timeZone: "UTC" };
  try {
    return new Intl.DateTimeFormat(intlLocale[locale], opts).format(date);
  } catch {
    return value;
  }
}

export function formatRange(
  start: string | undefined,
  end: string | undefined,
  locale: Locale,
  presentLabel: string,
): string {
  if (!start && !end) return "";
  if (start && !end) return `${formatDate(start, locale)} – ${presentLabel}`;
  if (start === end || !start) return formatDate(end, locale);
  return `${formatDate(start, locale)} – ${formatDate(end, locale)}`;
}

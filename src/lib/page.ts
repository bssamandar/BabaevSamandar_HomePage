import { notFound } from "next/navigation";
import type { Locale } from "@/types/content";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export type LocaleParams = { params: Promise<{ locale: string }> };

/** Resolves and validates the [locale] route segment. */
export async function resolveLocale(
  params: LocaleParams["params"],
): Promise<{ locale: Locale; d: ReturnType<typeof getDictionary> }> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale, d: getDictionary(locale) };
}

import type { Locale } from "@/types/content";

export const locales: Locale[] = ["en", "uz", "ru"];
export const defaultLocale: Locale = "en";

export const localeNames: Record<
  Locale,
  { short: string; native: string; htmlLang: string; ogLocale: string }
> = {
  en: { short: "EN", native: "English", htmlLang: "en", ogLocale: "en_US" },
  uz: { short: "UZ", native: "O‘zbekcha", htmlLang: "uz", ogLocale: "uz_UZ" },
  ru: { short: "RU", native: "Русский", htmlLang: "ru", ogLocale: "ru_RU" },
};

export function isLocale(value: string): value is Locale {
  return (locales as string[]).includes(value);
}

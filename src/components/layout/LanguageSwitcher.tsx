"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/types/content";
import { locales, localeNames } from "@/i18n/config";

/** Links to the same page in every language. Remembers the choice for the site root. */
export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() || `/${locale}/`;
  const rest = pathname.split("/").slice(2).join("/");
  const remember = (l: Locale) => {
    try {
      localStorage.setItem("locale", l);
    } catch {
      /* storage unavailable */
    }
  };
  return (
    <nav aria-label={label}>
      <ul className="border-line flex items-center rounded-md border text-xs font-medium">
        {locales.map((l) => (
          <li key={l}>
            <Link
              href={`/${l}/${rest}`.replace(/\/?$/, "/")}
              hrefLang={localeNames[l].htmlLang}
              lang={localeNames[l].htmlLang}
              aria-current={l === locale ? "true" : undefined}
              title={localeNames[l].native}
              onClick={() => remember(l)}
              className="text-muted hover:text-accent aria-[current=true]:bg-accent dark:aria-[current=true]:text-bg block px-2 py-1.5 aria-[current=true]:text-white"
            >
              <span aria-hidden>{localeNames[l].short}</span>
              <span className="sr-only">{localeNames[l].native}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

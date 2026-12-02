import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HtmlLang } from "@/components/layout/HtmlLang";
import { isLocale, locales, localeNames } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { navigation, profile, site } from "@/lib/site";
import { href, tr } from "@/lib/i18n";
import type { NavEntry } from "@/types/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const navLabel = (key: string) => (dict.nav as Record<string, string>)[key] ?? key;
  const nav = navigation.map((item: NavEntry) =>
    "children" in item
      ? {
          key: item.key,
          label: navLabel(item.key),
          children: item.children.map((c) => ({
            key: c.key,
            label: navLabel(c.key),
            href: href(locale, c.href),
          })),
        }
      : { key: item.key, label: navLabel(item.key), href: href(locale, item.href) },
  );
  const setLang = `document.documentElement.lang=${JSON.stringify(localeNames[locale].htmlLang)};`;

  return (
    <div lang={localeNames[locale].htmlLang} className="flex min-h-screen flex-col">
      <script dangerouslySetInnerHTML={{ __html: setLang }} />
      <HtmlLang lang={localeNames[locale].htmlLang} />
      <a
        href="#main"
        className="bg-accent sr-only z-50 rounded px-3 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {dict.common.skipToContent}
      </a>
      <Header
        locale={locale}
        siteName={tr(profile.name, locale)}
        subtitle={tr(profile.researchField, locale)}
        nav={nav}
        labels={{
          menu: dict.common.menu,
          closeMenu: dict.common.closeMenu,
          language: dict.common.language,
          theme: dict.common.theme,
        }}
      />
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 md:py-12">
        {children}
      </main>
      <Footer locale={locale} lastUpdated={site.lastUpdated} />
    </div>
  );
}

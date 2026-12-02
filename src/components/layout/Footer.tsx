import type { Locale } from "@/types/content";
import { getDictionary } from "@/i18n/dictionaries";
import { profile } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { ProfileLinks } from "@/components/academic/ProfileLinks";

export function Footer({ locale, lastUpdated }: { locale: Locale; lastUpdated: string }) {
  const d = getDictionary(locale).common;
  const year = new Date().getFullYear();
  return (
    <footer role="contentinfo" className="border-line bg-surface border-t">
      <div className="text-muted mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm sm:px-6 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-ink font-serif text-base">{tr(profile.name, locale)}</p>
          <p>
            {tr(profile.position, locale)}, {tr(profile.institution, locale)}
          </p>
          <p className="mt-2">
            © {year} {tr(profile.name, locale)}. {d.copyright} {d.codeLicense}
          </p>
          <p>
            {d.lastUpdated}: <time dateTime={lastUpdated}>{formatDate(lastUpdated, locale)}</time>
          </p>
        </div>
        <ProfileLinks locale={locale} compact />
      </div>
    </footer>
  );
}

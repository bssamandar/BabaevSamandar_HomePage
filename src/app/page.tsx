import type { Metadata } from "next";
import { basePath, absoluteUrl, profile } from "@/lib/site";
import { locales, localeNames, defaultLocale } from "@/i18n/config";
import { tr } from "@/lib/i18n";

export const metadata: Metadata = {
  title: tr(profile.name, "en"),
  alternates: { canonical: absoluteUrl(`/${defaultLocale}/`) },
  robots: { index: false, follow: true },
};

// The site root sends visitors to their saved or browser language (English by default).
const redirectScript = `(function(){var l=['en','uz','ru'],s=null;try{s=localStorage.getItem('locale')}catch(e){}if(l.indexOf(s)<0){var n=(navigator.language||'en').slice(0,2).toLowerCase();s=l.indexOf(n)>=0?n:'${defaultLocale}'}location.replace('${basePath}/'+s+'/'+location.search+location.hash)})();`;

export default function RootRedirect() {
  return (
    <main className="mx-auto max-w-md px-6 py-24 text-center">
      <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
      <noscript>
        <meta httpEquiv="refresh" content={`0; url=${basePath}/${defaultLocale}/`} />
      </noscript>
      <h1 className="text-2xl">{tr(profile.name, "en")}</h1>
      <ul className="mt-6 flex justify-center gap-6">
        {locales.map((l) => (
          <li key={l}>
            <a className="text-accent underline" href={`${basePath}/${l}/`} hrefLang={l}>
              {localeNames[l].native}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}

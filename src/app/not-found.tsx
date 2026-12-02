import { basePath } from "@/lib/site";
import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-6 py-24">
      {locales.map((l) => {
        const d = getDictionary(l).common;
        return (
          <section key={l} lang={l} className="border-line mb-10 border-b pb-8 last:border-0">
            <h1 className="text-2xl">{d.pageNotFound}</h1>
            <p className="text-muted mt-2">{d.pageNotFoundText}</p>
            <a className="text-accent mt-3 inline-block underline" href={`${basePath}/${l}/`}>
              {d.goHome}
            </a>
          </section>
        );
      })}
    </main>
  );
}

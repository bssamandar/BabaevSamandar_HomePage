import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getNews } from "@/lib/data";
import { EmptyState, PageHeader, Section } from "@/components/academic/Basics";
import { NewsList } from "@/components/academic/NewsList";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/news", { title: d.nav.news, metaKey: "news" });
}

export default async function NewsPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const news = getNews();
  const years = [...new Set(news.map((n) => n.date.slice(0, 4)))];
  return (
    <>
      <PageHeader title={d.news.archive} />
      {!news.length ? <EmptyState locale={locale} /> : null}
      <div className="max-w-3xl">
        {years.map((y) => (
          <Section key={y} title={y} id={`y${y}`}>
            <NewsList items={news.filter((n) => n.date.startsWith(y))} locale={locale} />
          </Section>
        ))}
      </div>
    </>
  );
}

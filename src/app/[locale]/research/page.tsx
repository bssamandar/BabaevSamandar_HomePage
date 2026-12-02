import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getResearch } from "@/lib/data";
import { tr } from "@/lib/i18n";
import { DraftBadge, PageHeader, Section } from "@/components/academic/Basics";
import { Markdown } from "@/components/academic/Markdown";
import { ResearchTopic } from "@/components/academic/ResearchTopic";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/research", { title: d.nav.research, metaKey: "research" });
}

export default async function ResearchPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const r = getResearch();
  const methodology = tr(r.methodology, locale);
  const collaborations = tr(r.collaborations, locale);
  return (
    <>
      <PageHeader title={d.nav.research} />
      <div className="grid gap-10 lg:grid-cols-[1fr_15rem]">
        <div className="max-w-3xl min-w-0">
          <Section title={d.research.overview} id="overview">
            <Markdown source={tr(r.overview, locale)} />
          </Section>
          {r.directions.length ? (
            <Section title={d.research.directions} id="directions">
              {r.directions.map((t) => (
                <ResearchTopic key={t.id} topic={t} locale={locale} />
              ))}
            </Section>
          ) : null}
          {r.completed.length ? (
            <Section title={d.research.completed} id="completed">
              {r.completed.map((t) => (
                <ResearchTopic key={t.id} topic={t} locale={locale} />
              ))}
            </Section>
          ) : null}
          {methodology ? (
            <Section title={d.research.methodology} id="methodology">
              <Markdown source={methodology} />
            </Section>
          ) : null}
          {collaborations ? (
            <Section title={d.research.collaborations} id="collaborations">
              <Markdown source={collaborations} />
            </Section>
          ) : null}
          {r.openProblems.length ? (
            <Section title={d.research.openProblems} id="open-problems">
              <ul className="list-disc space-y-2 pl-5">
                {r.openProblems.map((p, i) => (
                  <li key={i}>
                    <span className="font-medium">{tr(p.title, locale)}</span>
                    <DraftBadge draft={p.draft} locale={locale} />
                    {p.description ? (
                      <p className="text-muted">{tr(p.description, locale)}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
          {r.studentTopics.length ? (
            <Section title={d.research.studentTopics} id="student-topics">
              {(["phd", "masters"] as const).map((level) => {
                const topics = r.studentTopics.filter((t) => t.level === level);
                if (!topics.length) return null;
                return (
                  <div key={level} className="mb-4">
                    <h3 className="mb-2 font-sans text-base font-semibold">{d.research[level]}</h3>
                    <ul className="list-disc space-y-1 pl-5">
                      {topics.map((t, i) => (
                        <li key={i}>
                          {tr(t.title, locale)}
                          <DraftBadge draft={t.draft} locale={locale} />
                          {t.description ? (
                            <span className="text-muted"> — {tr(t.description, locale)}</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </Section>
          ) : null}
        </div>
        {r.directions.length ? (
          <nav aria-label={d.research.directions} className="no-print hidden lg:block">
            <div className="sticky top-32 text-sm">
              <p className="text-muted mb-2 font-semibold tracking-wide uppercase">
                {d.research.directions}
              </p>
              <ul className="border-line space-y-2 border-l pl-3">
                {r.directions.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="text-ink hover:text-accent hover:underline">
                      {tr(t.title, locale)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        ) : null}
      </div>
    </>
  );
}

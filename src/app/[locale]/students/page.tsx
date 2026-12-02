import Image from "next/image";
import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getStudents } from "@/lib/data";
import { tr } from "@/lib/i18n";
import { asset } from "@/lib/site";
import { DraftBadge, PageHeader, Section } from "@/components/academic/Basics";
import { Markdown } from "@/components/academic/Markdown";
import { ExtLink } from "@/components/academic/ExtLink";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/students", { title: d.nav.students, metaKey: "students" });
}

export default async function StudentsPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const { students, opportunities } = getStudents();
  return (
    <>
      <PageHeader title={d.nav.students} />
      <div className="max-w-3xl">
        {opportunities ? (
          <Section title={d.students.opportunities} id="opportunities">
            <Markdown source={tr(opportunities, locale)} />
          </Section>
        ) : null}
        {(["current", "former"] as const).map((status) => {
          const list = students.filter((s) => s.status === status);
          if (!list.length) return null;
          return (
            <Section key={status} title={d.students[status]} id={status}>
              {(["phd", "masters", "undergraduate"] as const).map((cat) => {
                const group = list.filter((s) => s.category === cat);
                if (!group.length) return null;
                return (
                  <div key={cat} className="mb-5">
                    <h3 className="text-muted mb-2 text-sm font-semibold tracking-wide uppercase">
                      {d.students[cat]}
                    </h3>
                    <ul className="space-y-4">
                      {group.map((s, i) => (
                        <li key={i} className="flex gap-4">
                          {s.photo ? (
                            <Image
                              src={asset(s.photo)}
                              alt={s.name}
                              width={64}
                              height={64}
                              className="h-16 w-16 rounded object-cover"
                            />
                          ) : null}
                          <div>
                            <p className="font-medium">
                              {s.url ? <ExtLink url={s.url}>{s.name}</ExtLink> : s.name}
                              <DraftBadge draft={s.draft} locale={locale} />
                            </p>
                            <p className="text-muted text-sm">
                              {[tr(s.program, locale), s.period].filter(Boolean).join(" · ")}
                            </p>
                            {s.topic ? <p className="text-sm">{tr(s.topic, locale)}</p> : null}
                            {s.currentPosition ? (
                              <p className="text-muted text-sm">
                                {d.students.currentPosition}: {tr(s.currentPosition, locale)}
                              </p>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </Section>
          );
        })}
      </div>
    </>
  );
}

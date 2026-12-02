import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getTeaching } from "@/lib/data";
import { tr } from "@/lib/i18n";
import { DraftBadge, EmptyState, PageHeader, Section } from "@/components/academic/Basics";
import { ExtLink } from "@/components/academic/ExtLink";
import type { Course, Locale } from "@/types/content";
import type { Dictionary } from "@/i18n/dictionaries";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/teaching", { title: d.nav.teaching, metaKey: "teaching" });
}

function CourseCard({ c, locale, d }: { c: Course; locale: Locale; d: Dictionary }) {
  const meta = [c.code, d.teaching[c.level], c.academicYear, tr(c.semester, locale)]
    .filter(Boolean)
    .join(" · ");
  return (
    <article id={c.id} className="border-line scroll-mt-32 border-b py-4 last:border-0">
      <h3 className="font-sans text-base font-semibold">
        {tr(c.title, locale)}
        <DraftBadge draft={c.draft} locale={locale} />
      </h3>
      <p className="text-muted text-sm">{meta}</p>
      {c.description ? <p className="mt-2">{tr(c.description, locale)}</p> : null}
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {c.syllabus ? (
          <li>
            <ExtLink url={c.syllabus}>{d.teaching.syllabus}</ExtLink>
          </li>
        ) : null}
        {[...(c.materials ?? []), ...(c.links ?? [])].map((m, i) => (
          <li key={i}>
            <ExtLink url={m.url}>{tr(m.label, locale)}</ExtLink>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default async function TeachingPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const t = getTeaching();
  const groups = (["current", "past"] as const).map((status) => ({
    status,
    levels: (["undergraduate", "graduate"] as const)
      .map((level) => ({
        level,
        courses: t.courses.filter((c) => c.status === status && c.level === level),
      }))
      .filter((g) => g.courses.length),
  }));
  const summary = tr(t.summary, locale);
  const empty =
    !summary &&
    !t.courses.length &&
    !t.lectureNotes.length &&
    !t.textbooks.length &&
    !t.resources.length;
  return (
    <>
      <PageHeader title={d.nav.teaching} intro={summary ? <p>{summary}</p> : undefined} />
      {empty ? <EmptyState locale={locale} /> : null}
      <div className="max-w-3xl">
        {groups
          .filter((g) => g.levels.length)
          .map((g) => (
            <Section key={g.status} title={d.teaching[g.status]} id={g.status}>
              {g.levels.map(({ level, courses }) => (
                <div key={level} className="mb-4">
                  <h3 className="text-muted mb-1 text-sm font-semibold tracking-wide uppercase">
                    {d.teaching[level]}
                  </h3>
                  {courses.map((c) => (
                    <CourseCard key={c.id} c={c} locale={locale} d={d} />
                  ))}
                </div>
              ))}
            </Section>
          ))}
        {t.lectureNotes.length ? (
          <Section title={d.teaching.lectureNotes} id="lecture-notes">
            <ul className="list-disc space-y-1 pl-5">
              {t.lectureNotes.map((n, i) => (
                <li key={i}>
                  <ExtLink url={n.url}>{tr(n.label, locale)}</ExtLink>
                  {n.description ? (
                    <span className="text-muted"> — {tr(n.description, locale)}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {t.textbooks.length ? (
          <Section title={d.teaching.textbooks} id="textbooks">
            <ul className="list-disc space-y-1 pl-5">
              {t.textbooks.map((b, i) => (
                <li key={i}>
                  {b.authors ? `${b.authors}. ` : ""}
                  {b.url ? (
                    <ExtLink url={b.url}>
                      <em>{b.title}</em>
                    </ExtLink>
                  ) : (
                    <em>{b.title}</em>
                  )}
                  {[b.publisher, b.year].filter(Boolean).length
                    ? `. ${[b.publisher, b.year].filter(Boolean).join(", ")}`
                    : ""}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {t.resources.length ? (
          <Section title={d.teaching.resources} id="resources">
            <ul className="list-disc space-y-1 pl-5">
              {t.resources.map((r, i) => (
                <li key={i}>
                  <ExtLink url={r.url}>{tr(r.label, locale)}</ExtLink>
                  {r.description ? (
                    <span className="text-muted"> — {tr(r.description, locale)}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
      </div>
    </>
  );
}

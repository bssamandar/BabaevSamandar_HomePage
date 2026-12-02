import type { Metadata } from "next";
import { Download } from "lucide-react";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { asset, profile, site } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { formatDate, formatRange } from "@/lib/format";
import {
  getAwards,
  getBiography,
  getCv,
  getProjects,
  getPublications,
  getTeaching,
} from "@/lib/data";
import { PageHeader, Section } from "@/components/academic/Basics";
import { Timeline } from "@/components/academic/Timeline";
import { PrintButton } from "@/components/academic/PrintButton";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/cv", { title: d.nav.cv, metaKey: "cv" });
}

export default async function CvPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const bio = getBiography();
  const cv = getCv();
  const pubs = getPublications();
  const awards = getAwards();
  const projects = getProjects();
  const courses = getTeaching().courses;
  const pubCounts = Object.entries(
    pubs.reduce<Record<string, number>>((a, p) => ({ ...a, [p.type]: (a[p.type] ?? 0) + 1 }), {}),
  );
  const teachingSummary = tr(cv.teachingSummary, locale) || tr(getTeaching().summary, locale);

  return (
    <>
      <PageHeader
        title={tr(profile.name, locale)}
        intro={
          <>
            <p>
              {tr(profile.degree, locale)} · {tr(profile.position, locale)},{" "}
              {tr(profile.institution, locale)}
            </p>
            <p className="mt-1 text-sm">
              {d.common.lastUpdated}:{" "}
              <time dateTime={site.lastUpdated}>{formatDate(site.lastUpdated, locale)}</time>
            </p>
            <div className="no-print mt-4 flex flex-wrap gap-2">
              {site.cvPdf ? (
                <a
                  href={asset(site.cvPdf)}
                  download
                  className="bg-accent dark:text-bg inline-flex items-center gap-1.5 rounded px-3 py-2 text-sm text-white"
                >
                  <Download size={15} aria-hidden /> {d.common.downloadCv}
                </a>
              ) : null}
              <PrintButton label={d.common.print} />
            </div>
          </>
        }
      />
      <div className="max-w-3xl">
        <Section title={d.cv.researchInterests} id="interests">
          <p>{profile.researchInterests.map((i) => tr(i, locale)).join(" · ")}</p>
        </Section>
        {bio.education.length ? (
          <Section title={d.cv.education} id="education">
            <Timeline items={bio.education} locale={locale} />
          </Section>
        ) : null}
        {bio.appointments.length ? (
          <Section title={d.cv.appointments} id="appointments">
            <Timeline items={bio.appointments} locale={locale} />
          </Section>
        ) : null}
        {bio.researchExperience.length ? (
          <Section title={d.cv.research} id="research">
            <Timeline items={bio.researchExperience} locale={locale} />
          </Section>
        ) : null}
        {pubs.length ? (
          <Section title={d.cv.publications} id="publications">
            <p>
              {d.pubs.total}: {pubs.length}
              {pubCounts
                .map(([t, n]) => ` · ${d.pubs.types[t as keyof typeof d.pubs.types]}: ${n}`)
                .join("")}
            </p>
          </Section>
        ) : null}
        {courses.length || teachingSummary ? (
          <Section title={d.cv.teaching} id="teaching">
            {teachingSummary ? <p className="mb-2">{teachingSummary}</p> : null}
            <ul className="list-disc pl-5">
              {courses.map((c) => (
                <li key={c.id}>
                  {[tr(c.title, locale), c.code, c.academicYear].filter(Boolean).join(", ")}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {awards.length ? (
          <Section title={d.cv.awards} id="awards">
            <ul className="list-disc pl-5">
              {awards.map((a) => (
                <li key={a.id}>
                  {tr(a.title, locale)}, {tr(a.organization, locale)}
                  {a.year ? ` (${a.year})` : ""}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {projects.length ? (
          <Section title={d.cv.projects} id="projects">
            <ul className="list-disc pl-5">
              {projects.map((p) => (
                <li key={p.id}>
                  {tr(p.title, locale)}
                  {p.start || p.end
                    ? ` (${formatRange(p.start, p.end, locale, d.common.present)})`
                    : ""}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {bio.service.length ? (
          <Section title={d.cv.service} id="service">
            <Timeline items={bio.service} locale={locale} />
          </Section>
        ) : null}
        {cv.skills.length ? (
          <Section title={d.cv.skills} id="skills">
            <p>{cv.skills.map((s) => tr(s, locale)).join(" · ")}</p>
          </Section>
        ) : null}
        {cv.languages.length ? (
          <Section title={d.cv.languages} id="languages">
            <ul>
              {cv.languages.map((l, i) => (
                <li key={i}>
                  {tr(l.language, locale)} —{" "}
                  <span className="text-muted">{tr(l.level, locale)}</span>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
      </div>
    </>
  );
}

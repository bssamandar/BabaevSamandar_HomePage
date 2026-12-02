import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getProjects, publicationsById } from "@/lib/data";
import { href, tr } from "@/lib/i18n";
import { formatRange } from "@/lib/format";
import { DraftBadge, EmptyState, PageHeader, Section } from "@/components/academic/Basics";
import { ExtLink } from "@/components/academic/ExtLink";
import Link from "next/link";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/projects", { title: d.nav.projects, metaKey: "projects" });
}

export default async function ProjectsPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const projects = getProjects();
  return (
    <>
      <PageHeader title={d.nav.projects} />
      {!projects.length ? <EmptyState locale={locale} /> : null}
      <div className="max-w-3xl">
        {(["ongoing", "completed"] as const).map((status) => {
          const list = projects.filter((p) => p.status === status);
          if (!list.length) return null;
          return (
            <Section key={status} title={d.projects[status]} id={status}>
              {list.map((p) => {
                const pubs = publicationsById(p.relatedPublications);
                return (
                  <article
                    key={p.id}
                    id={p.id}
                    className="border-line scroll-mt-32 border-b py-4 last:border-0"
                  >
                    <h3 className="font-sans text-base font-semibold">
                      {tr(p.title, locale)}
                      <DraftBadge draft={p.draft} locale={locale} />
                    </h3>
                    <p className="text-muted text-sm">
                      {formatRange(p.start, p.end, locale, d.common.present)}
                    </p>
                    {p.description ? <p className="mt-2">{tr(p.description, locale)}</p> : null}
                    <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[10rem_1fr]">
                      {p.funder ? (
                        <>
                          <dt className="text-muted">{d.projects.funder}</dt>
                          <dd>{tr(p.funder, locale)}</dd>
                        </>
                      ) : null}
                      {p.grantNumber ? (
                        <>
                          <dt className="text-muted">{d.projects.grant}</dt>
                          <dd>{p.grantNumber}</dd>
                        </>
                      ) : null}
                      {p.pi ? (
                        <>
                          <dt className="text-muted">{d.projects.pi}</dt>
                          <dd>{p.pi}</dd>
                        </>
                      ) : null}
                      {p.members?.length ? (
                        <>
                          <dt className="text-muted">{d.projects.members}</dt>
                          <dd>{p.members.join(", ")}</dd>
                        </>
                      ) : null}
                      {p.outcomes ? (
                        <>
                          <dt className="text-muted">{d.projects.outcomes}</dt>
                          <dd>{tr(p.outcomes, locale)}</dd>
                        </>
                      ) : null}
                    </dl>
                    {pubs.length ? (
                      <ul className="mt-2 list-disc pl-5 text-sm">
                        {pubs.map((pub) => (
                          <li key={pub.id}>
                            <Link
                              className="text-accent hover:underline"
                              href={`${href(locale, "/publications")}#${pub.id}`}
                            >
                              {pub.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {p.url ? (
                      <p className="mt-2 text-sm">
                        <ExtLink url={p.url}>{d.common.website}</ExtLink>
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </Section>
          );
        })}
      </div>
    </>
  );
}

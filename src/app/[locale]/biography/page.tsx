import type { Metadata } from "next";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { getBiography } from "@/lib/data";
import { tr } from "@/lib/i18n";
import { PageHeader, Section } from "@/components/academic/Basics";
import { Markdown } from "@/components/academic/Markdown";
import { Timeline } from "@/components/academic/Timeline";
import type { TimelineItem } from "@/types/content";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/biography", { title: d.nav.biography, metaKey: "biography" });
}

export default async function BiographyPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const bio = getBiography();
  const sections: [keyof typeof d.bio, TimelineItem[]][] = [
    ["education", bio.education],
    ["appointments", bio.appointments],
    ["researchExperience", bio.researchExperience],
    ["collaborations", bio.collaborations],
    ["visitingPositions", bio.visitingPositions],
    ["memberships", bio.memberships],
    ["service", bio.service],
  ];
  return (
    <>
      <PageHeader title={d.nav.biography} />
      <div className="max-w-3xl">
        <Section title={d.bio.summary} id="summary">
          <Markdown source={tr(bio.summary, locale)} />
        </Section>
        {sections
          .filter(([, items]) => items.length)
          .map(([key, items]) => (
            <Section key={key} title={d.bio[key]} id={key}>
              <Timeline items={items} locale={locale} />
            </Section>
          ))}
      </div>
    </>
  );
}

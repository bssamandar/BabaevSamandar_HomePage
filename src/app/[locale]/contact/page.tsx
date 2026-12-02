import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";
import { profile } from "@/lib/site";
import { tr } from "@/lib/i18n";
import { PageHeader, Section } from "@/components/academic/Basics";
import { ProfileLinks } from "@/components/academic/ProfileLinks";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, d } = await resolveLocale(params);
  return pageMetadata(locale, "/contact", { title: d.nav.contact, metaKey: "contact" });
}

export default async function ContactPage({ params }: LocaleParams) {
  const { locale, d } = await resolveLocale(params);
  const c = profile.contact;
  const rows: [string, string][] = (
    [
      [d.contact.university, tr(c.university, locale)],
      [d.contact.department, tr(c.department, locale)],
      [d.contact.office, tr(c.office, locale)],
      [d.contact.address, tr(c.address, locale)],
    ] as [string, string][]
  ).filter(([, v]) => v);
  return (
    <>
      <PageHeader title={d.nav.contact} intro={<p>{d.contact.intro}</p>} />
      <div className="grid max-w-4xl gap-10 md:grid-cols-2">
        <div>
          <address className="not-italic">
            <p className="font-serif text-xl">{tr(profile.name, locale)}</p>
            <p className="text-muted">
              {tr(profile.position, locale)}
              {profile.administrativePosition
                ? `, ${tr(profile.administrativePosition, locale)}`
                : ""}
            </p>
            <dl className="mt-4 space-y-2">
              {c.email ? (
                <div>
                  <dt className="text-muted text-sm">{d.contact.email}</dt>
                  <dd>
                    <a
                      href={`mailto:${c.email}`}
                      className="text-accent inline-flex items-center gap-1.5 underline"
                    >
                      <Mail size={15} aria-hidden /> {c.email}
                    </a>
                  </dd>
                </div>
              ) : null}
              {rows.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted text-sm">{label}</dt>
                  <dd className="whitespace-pre-line">{value}</dd>
                </div>
              ))}
            </dl>
          </address>
          {!c.email ? <p className="text-muted mt-6">{d.contact.emailNotConfigured}</p> : null}
        </div>
        <Section title={d.home.profiles}>
          <ProfileLinks locale={locale} />
        </Section>
      </div>
    </>
  );
}

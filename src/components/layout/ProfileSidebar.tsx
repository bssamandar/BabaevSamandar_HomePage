import Image from "next/image";
import Link from "next/link";
import { Download, FileText } from "lucide-react";
import type { Locale } from "@/types/content";
import { getDictionary } from "@/i18n/dictionaries";
import { asset, profile, site } from "@/lib/site";
import { href, tr } from "@/lib/i18n";
import { ProfileLinks } from "@/components/academic/ProfileLinks";

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ProfileSidebar({ locale }: { locale: Locale }) {
  const d = getDictionary(locale);
  const name = tr(profile.name, locale);
  return (
    <aside aria-label={d.home.profiles} className="lg:sticky lg:top-32">
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:gap-6 sm:text-left lg:flex-col lg:items-start lg:gap-0">
        {profile.photo ? (
          <Image
            src={asset(profile.photo)}
            alt={name}
            width={320}
            height={400}
            priority
            className="border-line aspect-[4/5] w-44 rounded border object-cover sm:w-40 lg:w-full"
          />
        ) : (
          <div
            role="img"
            aria-label={name}
            className="border-line bg-accent-bg text-accent flex aspect-[4/5] w-40 items-center justify-center rounded border font-serif text-5xl lg:w-full"
          >
            {initials(name)}
          </div>
        )}
        <div className="mt-4 sm:mt-0 lg:mt-5">
          <h1 className="text-2xl leading-tight font-semibold">{name}</h1>
          <p className="text-muted mt-1 text-sm">{tr(profile.degree, locale)}</p>
          <p className="mt-3 font-medium">{tr(profile.position, locale)}</p>
          {profile.administrativePosition ? (
            <p className="text-sm">{tr(profile.administrativePosition, locale)}</p>
          ) : null}
          <p className="text-muted mt-1 text-sm">{tr(profile.institution, locale)}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
        {site.cvPdf ? (
          <a
            href={asset(site.cvPdf)}
            className="bg-accent dark:text-bg inline-flex items-center gap-1.5 rounded px-3 py-2 text-sm text-white hover:opacity-90"
            download
          >
            <Download size={15} aria-hidden /> {d.common.downloadCv}
          </a>
        ) : null}
        <Link
          href={href(locale, "/cv")}
          className="border-line text-accent hover:bg-accent-bg inline-flex items-center gap-1.5 rounded border px-3 py-2 text-sm"
        >
          <FileText size={15} aria-hidden /> {d.common.viewCv}
        </Link>
      </div>
      <div className="border-line mt-6 border-t pt-4">
        <h2 className="text-muted mb-2 text-xs font-semibold tracking-wide uppercase">
          {d.home.profiles}
        </h2>
        <ProfileLinks locale={locale} />
        {profile.identifiers.orcid ? (
          <p className="text-muted mt-2 text-xs">ORCID: {profile.identifiers.orcid}</p>
        ) : null}
        {profile.identifiers.scopusAuthorId ? (
          <p className="text-muted text-xs">
            Scopus Author ID: {profile.identifiers.scopusAuthorId}
          </p>
        ) : null}
        {profile.identifiers.webOfScienceId ? (
          <p className="text-muted text-xs">
            Web of Science ResearcherID: {profile.identifiers.webOfScienceId}
          </p>
        ) : null}
      </div>
    </aside>
  );
}

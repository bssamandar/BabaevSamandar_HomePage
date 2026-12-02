import { ExternalLink, Mail } from "lucide-react";
import type { Locale, ProfileLinks as Links } from "@/types/content";
import { getDictionary } from "@/i18n/dictionaries";
import { profile } from "@/lib/site";

const labels: Record<keyof Links, string> = {
  googleScholar: "Google Scholar",
  orcid: "ORCID",
  scopus: "Scopus",
  webOfScience: "Web of Science",
  researchGate: "ResearchGate",
  github: "GitHub",
  university: "University profile",
  email: "Email",
};
const universityLabel: Record<Locale, string> = {
  en: "University profile",
  uz: "Universitet sahifasi",
  ru: "Страница в университете",
};

/** Shows only the academic profile links that are configured in profile.json. */
export function ProfileLinks({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const entries = (Object.keys(labels) as (keyof Links)[])
    .map((key) => [key, profile.links[key]?.trim()] as const)
    .filter(([, url]) => !!url);
  if (!entries.length) return null;
  const d = getDictionary(locale);
  return (
    <ul className={compact ? "flex flex-wrap gap-x-4 gap-y-1 text-sm" : "space-y-1.5 text-sm"}>
      {entries.map(([key, url]) => {
        const isEmail = key === "email";
        const label = isEmail
          ? d.contact.email
          : key === "university"
            ? universityLabel[locale]
            : labels[key];
        return (
          <li key={key}>
            <a
              href={isEmail ? `mailto:${url}` : url}
              {...(isEmail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              className="text-accent inline-flex items-center gap-1.5 hover:underline"
            >
              {isEmail ? <Mail size={14} aria-hidden /> : <ExternalLink size={14} aria-hidden />}
              {label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

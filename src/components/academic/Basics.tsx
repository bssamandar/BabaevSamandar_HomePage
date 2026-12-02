import type { ReactNode } from "react";
import type { Locale } from "@/types/content";
import { getDictionary } from "@/i18n/dictionaries";
import { ProfileLinks } from "./ProfileLinks";

export function PageHeader({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <div className="border-line mb-8 border-b pb-6">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      {intro ? <div className="text-muted mt-3 max-w-3xl">{intro}</div> : null}
    </div>
  );
}

export function Section({
  title,
  id,
  children,
  level = 2,
}: {
  title: string;
  id?: string;
  children: ReactNode;
  level?: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="mb-10">
      <H
        id={id ? `${id}-title` : undefined}
        className={
          level === 2
            ? "border-line text-accent mb-4 border-b pb-2 text-xl font-semibold"
            : "mb-3 text-lg font-semibold"
        }
      >
        {title}
      </H>
      {children}
    </section>
  );
}

export function DraftBadge({ draft, locale }: { draft?: boolean; locale: Locale }) {
  if (!draft) return null;
  return (
    <span className="border-highlight text-highlight ml-2 inline-block rounded border px-1.5 py-0.5 align-middle text-[0.7rem] font-medium">
      {getDictionary(locale).common.draft}
    </span>
  );
}

export function EmptyState({
  locale,
  showProfiles = false,
}: {
  locale: Locale;
  showProfiles?: boolean;
}) {
  const d = getDictionary(locale).common;
  return (
    <div className="border-line text-muted rounded-md border border-dashed px-5 py-6">
      <p>{d.beingUpdated}</p>
      {showProfiles ? (
        <div className="mt-3">
          <p className="mb-2 text-sm">{d.seeProfiles}</p>
          <ProfileLinks locale={locale} compact />
        </div>
      ) : null}
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="bg-accent-bg text-accent inline-block rounded px-2 py-0.5 text-xs">
      {children}
    </span>
  );
}

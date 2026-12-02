import type { Locale, TimelineItem } from "@/types/content";
import { tr } from "@/lib/i18n";
import { DraftBadge } from "./Basics";

export function Timeline({ items, locale }: { items: TimelineItem[]; locale: Locale }) {
  return (
    <ol className="border-line relative space-y-5 border-l pl-6">
      {items.map((item, i) => {
        const period = tr(item.period, locale);
        const org = [tr(item.organization, locale), tr(item.location, locale)]
          .filter(Boolean)
          .join(", ");
        return (
          <li key={i} className="relative">
            <span
              aria-hidden
              className="border-accent bg-bg absolute top-1.5 -left-[1.95rem] h-2.5 w-2.5 rounded-full border-2"
            />
            {period ? <p className="text-muted text-sm tabular-nums">{period}</p> : null}
            <p className="font-medium">
              {tr(item.title, locale)}
              <DraftBadge draft={item.draft} locale={locale} />
            </p>
            {org ? <p className="text-muted">{org}</p> : null}
            {item.description ? (
              <p className="mt-1 text-sm">{tr(item.description, locale)}</p>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

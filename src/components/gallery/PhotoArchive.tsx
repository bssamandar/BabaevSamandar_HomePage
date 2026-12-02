"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { EventCardView } from "./types";

interface Labels {
  allYears: string;
  allCategories: string;
  filterYear: string;
  filterCategory: string;
  photosCount: string;
  timeline: string;
  noEvents: string;
  draft: string;
}

/** Year-based academic photo archive. Years and categories are derived from the event data. */
export function PhotoArchive({
  events,
  labels,
  categoryLabels,
}: {
  events: EventCardView[];
  labels: Labels;
  categoryLabels: Record<string, string>;
}) {
  const [year, setYear] = useState<number | null>(null);
  const [category, setCategory] = useState("");
  const years = useMemo(
    () => [...new Set(events.map((e) => e.year))].sort((a, b) => b - a),
    [events],
  );
  const categories = useMemo(() => [...new Set(events.map((e) => e.category))], [events]);
  const filtered = events.filter(
    (e) => (year == null || e.year === year) && (!category || e.category === category),
  );
  const byYear = years
    .map((y) => [y, filtered.filter((e) => e.year === y)] as const)
    .filter(([, list]) => list.length);

  const chip =
    "rounded-full border px-3 py-1 text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white dark:aria-pressed:text-bg border-line text-ink hover:border-accent";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_14rem]">
      <div>
        <div className="no-print mb-6 space-y-3">
          <div role="group" aria-label={labels.filterYear} className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={year == null}
              className={chip}
              onClick={() => setYear(null)}
            >
              {labels.allYears}
            </button>
            {years.map((y) => (
              <button
                key={y}
                type="button"
                aria-pressed={year === y}
                className={chip}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>
          {categories.length > 1 ? (
            <label className="block max-w-xs text-sm">
              <span className="sr-only">{labels.filterCategory}</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="border-line bg-surface text-ink w-full rounded border px-2.5 py-2"
              >
                <option value="">{labels.allCategories}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabels[c] ?? c}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>

        {byYear.length === 0 ? <p className="text-muted">{labels.noEvents}</p> : null}
        {byYear.map(([y, list]) => (
          <section
            key={y}
            id={`year-${y}`}
            aria-labelledby={`year-${y}-h`}
            className="mb-10 scroll-mt-32"
          >
            <h2
              id={`year-${y}-h`}
              className="border-line text-accent mb-4 border-b pb-1 text-2xl font-semibold"
            >
              {y}
            </h2>
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((e) => (
                <li key={e.slug}>
                  <Link href={e.href} className="group block">
                    <div className="border-line bg-accent-bg relative aspect-[3/2] overflow-hidden rounded border">
                      <Image
                        src={e.cover}
                        alt={e.coverAlt}
                        fill
                        sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        loading="lazy"
                      />
                    </div>
                    <p className="text-accent-soft mt-2 text-xs tracking-wide uppercase">
                      {e.categoryLabel}
                    </p>
                    <h3 className="group-hover:text-accent font-sans text-base font-semibold group-hover:underline">
                      {e.title}
                    </h3>
                    <p className="text-muted text-sm">
                      <time dateTime={e.date}>{e.dateLabel}</time>
                      {e.location ? ` · ${e.location}` : ""}
                    </p>
                    <p className="text-muted text-sm">
                      {labels.photosCount.replace("{n}", String(e.count))}
                      {e.draft ? (
                        <span className="text-highlight ml-2">({labels.draft})</span>
                      ) : null}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <aside aria-label={labels.timeline} className="no-print hidden lg:block">
        <div className="sticky top-32">
          <h2 className="text-muted mb-3 text-sm font-semibold tracking-wide uppercase">
            {labels.timeline}
          </h2>
          <ol className="border-line space-y-3 border-l pl-4 text-sm">
            {events.map((e) => (
              <li key={e.slug} className="relative">
                <span
                  aria-hidden
                  className="bg-accent absolute top-1.5 -left-[1.3rem] h-2 w-2 rounded-full"
                />
                <time dateTime={e.date} className="text-muted block text-xs">
                  {e.dateLabel}
                </time>
                <Link href={e.href} className="text-ink hover:text-accent hover:underline">
                  {e.title}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}

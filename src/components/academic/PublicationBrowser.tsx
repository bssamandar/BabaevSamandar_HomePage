"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { PublicationView } from "./publication-model";
import { PublicationItem, type PublicationLabels } from "./PublicationItem";

interface Labels extends PublicationLabels {
  search: string;
  searchPlaceholder: string;
  year: string;
  type: string;
  topic: string;
  all: string;
  selectedOnly: string;
  reset: string;
  showing: string;
  noResults: string;
  types: Record<string, string>;
}

export function PublicationBrowser({
  pubs,
  labels,
  topicLabels,
}: {
  pubs: PublicationView[];
  labels: Labels;
  topicLabels: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [type, setType] = useState("");
  const [topic, setTopic] = useState("");
  const [selectedOnly, setSelectedOnly] = useState(false);

  const years = useMemo(() => [...new Set(pubs.map((p) => p.year))].sort((a, b) => b - a), [pubs]);
  const types = useMemo(() => [...new Set(pubs.map((p) => p.type))], [pubs]);
  const topics = useMemo(() => [...new Set(pubs.flatMap((p) => p.topics))], [pubs]);

  const filtered = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return pubs.filter(
      (p) =>
        (!year || String(p.year) === year) &&
        (!type || p.type === type) &&
        (!topic || p.topics.includes(topic)) &&
        (!selectedOnly || p.selected) &&
        terms.every((t) => p.searchText.includes(t)),
    );
  }, [pubs, query, year, type, topic, selectedOnly]);

  const grouped = useMemo(() => {
    const map = new Map<number, PublicationView[]>();
    for (const p of filtered) map.set(p.year, [...(map.get(p.year) ?? []), p]);
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, [filtered]);

  const reset = () => {
    setQuery("");
    setYear("");
    setType("");
    setTopic("");
    setSelectedOnly(false);
  };
  const field = "w-full rounded border border-line bg-surface px-2.5 py-2 text-sm text-ink";

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="no-print border-line bg-surface mb-6 grid gap-3 rounded-md border p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]"
      >
        <label className="block text-sm sm:col-span-2 lg:col-span-1">
          <span className="text-muted mb-1 block">{labels.search}</span>
          <span className="relative block">
            <Search
              size={15}
              aria-hidden
              className="text-muted absolute top-1/2 left-2.5 -translate-y-1/2"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              className={`${field} pl-8`}
            />
          </span>
        </label>
        <label className="block text-sm">
          <span className="text-muted mb-1 block">{labels.year}</span>
          <select value={year} onChange={(e) => setYear(e.target.value)} className={field}>
            <option value="">{labels.all}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted mb-1 block">{labels.type}</span>
          <select value={type} onChange={(e) => setType(e.target.value)} className={field}>
            <option value="">{labels.all}</option>
            {types.map((t) => (
              <option key={t} value={t}>
                {labels.types[t] ?? t}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted mb-1 block">{labels.topic}</span>
          <select value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>
            <option value="">{labels.all}</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {topicLabels[t] ?? t}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm sm:col-span-2 lg:col-span-4">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedOnly}
              onChange={(e) => setSelectedOnly(e.target.checked)}
            />
            {labels.selectedOnly}
          </label>
          <span className="text-muted" aria-live="polite">
            {labels.showing
              .replace("{shown}", String(filtered.length))
              .replace("{total}", String(pubs.length))}
          </span>
          <button type="button" onClick={reset} className="text-accent underline">
            {labels.reset}
          </button>
        </div>
      </form>

      {grouped.length === 0 ? <p className="text-muted">{labels.noResults}</p> : null}
      {grouped.map(([y, list]) => (
        <section key={y} aria-labelledby={`year-${y}`} className="mb-6">
          <h2
            id={`year-${y}`}
            className="border-line text-accent border-b pb-1 text-xl font-semibold"
          >
            {y}
          </h2>
          <div className="divide-line divide-y">
            {list.map((p) => (
              <PublicationItem key={p.id} pub={p} labels={labels} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

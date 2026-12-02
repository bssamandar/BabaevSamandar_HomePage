"use client";

import { useState } from "react";
import { Check, Copy, FileText, Link as LinkIcon } from "lucide-react";
import type { PublicationView } from "./publication-model";

export interface PublicationLabels {
  abstract: string;
  hideAbstract: string;
  bibtex: string;
  copyBibtex: string;
  copied: string;
  pdf: string;
  publisher: string;
  selected: string;
  draft: string;
}

export function PublicationItem({
  pub,
  labels,
}: {
  pub: PublicationView;
  labels: PublicationLabels;
}) {
  const [showAbstract, setShowAbstract] = useState(false);
  const [showBib, setShowBib] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pub.bibtex);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = pub.bibtex;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const btn =
    "inline-flex items-center gap-1 rounded border border-line px-2 py-0.5 text-xs text-accent hover:bg-accent-bg";

  return (
    <article
      id={pub.id}
      className="scroll-mt-32 py-4"
      itemScope
      itemType="https://schema.org/ScholarlyArticle"
    >
      <h3 className="font-sans text-base leading-snug font-semibold" itemProp="name">
        <span dangerouslySetInnerHTML={{ __html: pub.titleHtml }} />
        {pub.selected ? (
          <span className="text-accent-soft ml-2 align-middle text-xs font-normal">
            ★ {labels.selected}
          </span>
        ) : null}
        {pub.draft ? (
          <span className="border-highlight text-highlight ml-2 rounded border px-1.5 align-middle text-[0.7rem] font-normal">
            {labels.draft}
          </span>
        ) : null}
      </h3>
      <p className="mt-0.5 text-sm">
        {pub.authors.map((a, i) => (
          <span key={i}>
            {a.me ? <strong className="text-accent font-semibold">{a.name}</strong> : a.name}
            {i < pub.authors.length - 1 ? ", " : ""}
          </span>
        ))}
      </p>
      <p className="text-muted text-sm">
        {pub.venue ? <em>{pub.venue}</em> : null}
        {pub.venue ? ", " : ""}
        <span itemProp="datePublished">{pub.year}</span>
        {pub.quartile ? <span className="ml-2 text-xs">· {pub.quartile}</span> : null}
        {pub.indexing.length ? (
          <span className="ml-2 text-xs">· {pub.indexing.join(", ")}</span>
        ) : null}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {pub.doiHref ? (
          <a className={btn} href={pub.doiHref} target="_blank" rel="noopener noreferrer">
            <LinkIcon size={12} aria-hidden /> DOI
          </a>
        ) : null}
        {pub.url ? (
          <a className={btn} href={pub.url} target="_blank" rel="noopener noreferrer">
            <LinkIcon size={12} aria-hidden /> {labels.publisher}
          </a>
        ) : null}
        {pub.pdf ? (
          <a className={btn} href={pub.pdf} target="_blank" rel="noopener noreferrer">
            <FileText size={12} aria-hidden /> {labels.pdf}
          </a>
        ) : null}
        {pub.abstractHtml ? (
          <button
            type="button"
            className={btn}
            aria-expanded={showAbstract}
            aria-controls={`${pub.id}-abstract`}
            onClick={() => setShowAbstract((v) => !v)}
          >
            {showAbstract ? labels.hideAbstract : labels.abstract}
          </button>
        ) : null}
        <button
          type="button"
          className={btn}
          aria-expanded={showBib}
          aria-controls={`${pub.id}-bibtex`}
          onClick={() => setShowBib((v) => !v)}
        >
          {labels.bibtex}
        </button>
        <button type="button" className={btn} onClick={copy} aria-live="polite">
          {copied ? <Check size={12} aria-hidden /> : <Copy size={12} aria-hidden />}
          {copied ? labels.copied : labels.copyBibtex}
        </button>
      </div>
      {pub.abstractHtml ? (
        <div
          id={`${pub.id}-abstract`}
          hidden={!showAbstract}
          className="prose prose-academic border-line mt-3 max-w-none border-l-2 pl-4 text-sm"
          dangerouslySetInnerHTML={{ __html: pub.abstractHtml }}
        />
      ) : null}
      <pre
        id={`${pub.id}-bibtex`}
        hidden={!showBib}
        className="border-line bg-accent-bg mt-3 overflow-x-auto rounded border p-3 text-xs"
      >
        <code>{pub.bibtex}</code>
      </pre>
    </article>
  );
}

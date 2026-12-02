// Imports publications from a BibTeX file into src/data/publications.json.
// Usage: npm run import-bibtex -- path/to/file.bib [--replace]
// Existing entries with the same id are updated; others are kept unless --replace is given.
// Imported entries are marked "draft": true so they can be checked before publishing.
import fs from "node:fs";

const [file, ...flags] = process.argv.slice(2);
if (!file) {
  console.error("Usage: npm run import-bibtex -- publications.bib [--replace] [--publish]");
  process.exit(1);
}
const src = fs.readFileSync(file, "utf8");

function parseEntries(text) {
  const entries = [];
  let i = 0;
  while ((i = text.indexOf("@", i)) !== -1) {
    const m = /^@(\w+)\s*\{\s*([^,\s]+)\s*,/.exec(text.slice(i));
    if (!m) {
      i++;
      continue;
    }
    const type = m[1].toLowerCase();
    if (["comment", "string", "preamble"].includes(type)) {
      i++;
      continue;
    }
    // Find the matching closing brace of the entry.
    let depth = 0,
      j = text.indexOf("{", i);
    for (; j < text.length; j++) {
      if (text[j] === "{") depth++;
      else if (text[j] === "}" && --depth === 0) break;
    }
    const raw = text.slice(i, j + 1);
    const body = text.slice(i + m[0].length, j);
    entries.push({ type, key: m[2], raw, fields: parseFields(body) });
    i = j + 1;
  }
  return entries;
}

function parseFields(body) {
  const fields = {};
  const re = /(\w+)\s*=\s*/g;
  let m;
  while ((m = re.exec(body))) {
    const name = m[1].toLowerCase();
    let k = re.lastIndex,
      value = "";
    if (body[k] === "{") {
      let depth = 0,
        s = k;
      for (; k < body.length; k++) {
        if (body[k] === "{") depth++;
        else if (body[k] === "}" && --depth === 0) break;
      }
      value = body.slice(s + 1, k);
      k++;
    } else if (body[k] === '"') {
      const e = body.indexOf('"', k + 1);
      value = body.slice(k + 1, e);
      k = e + 1;
    } else {
      const e = body.slice(k).search(/[,\n}]/);
      value = body.slice(k, e === -1 ? undefined : k + e).trim();
      k += e === -1 ? body.length : e;
    }
    fields[name] = clean(value);
    re.lastIndex = k;
  }
  return fields;
}

const clean = (s) =>
  s.replace(/\s+/g, " ").replace(/[{}]/g, "").replace(/\\&/g, "&").replace(/--/g, "–").trim();
const authorName = (a) => {
  const t = a.trim();
  if (!t.includes(",")) return t;
  const [last, first] = t.split(",").map((x) => x.trim());
  return `${first} ${last}`.trim();
};
const typeMap = {
  article: "journal",
  inproceedings: "conference",
  conference: "conference",
  proceedings: "conference",
  book: "book",
  incollection: "chapter",
  inbook: "chapter",
  phdthesis: "other",
  mastersthesis: "other",
  techreport: "other",
  unpublished: "preprint",
  misc: "preprint",
};

const imported = parseEntries(src).map(({ type, key, raw, fields: f }) => {
  const pub = {
    draft: !flags.includes("--publish"),
    id: key,
    type: typeMap[type] ?? "other",
    title: f.title ?? key,
    authors: (f.author ?? "")
      .split(/\s+and\s+/i)
      .filter(Boolean)
      .map(authorName),
    year: Number(f.year) || new Date().getFullYear(),
    venue: f.journal || f.booktitle || f.series || undefined,
    publisher: f.publisher || undefined,
    volume: f.volume || undefined,
    issue: f.number || f.issue || undefined,
    pages: f.pages || undefined,
    doi: f.doi ? f.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "") : undefined,
    url: f.url || undefined,
    abstract: f.abstract || undefined,
    keywords: f.keywords
      ? f.keywords
          .split(/[;,]/)
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined,
    bibtex: raw.trim(),
  };
  return Object.fromEntries(Object.entries(pub).filter(([, v]) => v !== undefined));
});

const target = "src/data/publications.json";
const existing = flags.includes("--replace") ? [] : JSON.parse(fs.readFileSync(target, "utf8"));
const byId = new Map(existing.map((p) => [p.id, p]));
for (const p of imported) byId.set(p.id, { ...(byId.get(p.id) ?? {}), ...p });
const result = [...byId.values()].sort((a, b) => b.year - a.year);
fs.writeFileSync(target, JSON.stringify(result, null, 2) + "\n");
console.log(`Imported ${imported.length} entries; ${result.length} publications in ${target}.`);
if (!flags.includes("--publish"))
  console.log(
    'Imported entries are drafts. Check them, then remove "draft": true (or run with --publish).',
  );

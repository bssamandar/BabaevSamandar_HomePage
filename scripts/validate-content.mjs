// Validates every content file before building: required fields, IDs, dates, file paths.
// Usage: npm run validate
import fs from "node:fs";
import path from "node:path";

const errors = [];
const warnings = [];
const read = (p) => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch (e) {
    errors.push(`${p}: invalid JSON (${e.message})`);
    return null;
  }
};
const DATE = /^\d{4}(-\d{2}(-\d{2})?)?$/;
const isText = (v) =>
  typeof v === "string" ||
  (v && typeof v === "object" && ["en", "uz", "ru"].some((k) => typeof v[k] === "string"));
const textEn = (v) => (typeof v === "string" ? v : (v?.en ?? ""));
const publicFile = (src, where) => {
  if (!src || /^https?:/.test(src)) return;
  const p = path.join("public", src.replace(/^\//, ""));
  if (!fs.existsSync(p)) errors.push(`${where}: file not found: ${src} (expected at ${p})`);
};
const need = (obj, keys, where) => {
  for (const k of keys)
    if (obj?.[k] === undefined || obj[k] === "" || obj[k] === null)
      errors.push(`${where}: missing "${k}"`);
};
const uniqueIds = (list, where) => {
  const seen = new Set();
  for (const item of list) {
    if (!item.id) continue;
    if (seen.has(item.id)) errors.push(`${where}: duplicate id "${item.id}"`);
    seen.add(item.id);
  }
  return seen;
};
const D = "src/data";

// Site & profile
const site = read(`${D}/site.json`);
need(site, ["siteUrl", "defaultLocale", "locales", "lastUpdated"], "site.json");
if (site?.cvPdf) publicFile(site.cvPdf, "site.json cvPdf");
const profile = read(`${D}/profile.json`);
need(profile, ["name", "degree", "position", "institution", "shortBio"], "profile.json");
if (profile?.photo) publicFile(profile.photo, "profile.json photo");
for (const [k, v] of Object.entries(profile?.links ?? {})) {
  if (v && k !== "email" && !/^https:\/\//.test(v))
    warnings.push(`profile.json links.${k}: should start with https://`);
}
for (const [loc] of [["uz"], ["ru"]]) {
  if (typeof profile?.shortBio === "object" && !profile.shortBio[loc])
    warnings.push(`profile.json shortBio: missing ${loc} translation (English is shown)`);
}

// Publications
const pubs = read(`${D}/publications.json`) ?? [];
const pubIds = uniqueIds(pubs, "publications.json");
const TYPES = [
  "journal",
  "conference",
  "book",
  "chapter",
  "preprint",
  "monograph",
  "software",
  "other",
];
pubs.forEach((p, i) => {
  const w = `publications.json[${i}] ${p.id ?? ""}`;
  need(p, ["id", "type", "title", "authors", "year"], w);
  if (p.type && !TYPES.includes(p.type)) errors.push(`${w}: unknown type "${p.type}"`);
  if (!Array.isArray(p.authors) || !p.authors.length)
    errors.push(`${w}: authors must be a non-empty list`);
  if (p.doi && /\s/.test(p.doi)) errors.push(`${w}: DOI contains spaces`);
  if (p.pdf) publicFile(p.pdf, w);
});

// Research topics
const research = read(`${D}/research.json`);
const topicIds = new Set(
  [...(research?.directions ?? []), ...(research?.completed ?? [])].map((t) => t.id),
);
pubs.forEach((p) =>
  (p.topics ?? []).forEach(
    (t) =>
      !topicIds.has(t) &&
      warnings.push(`publication ${p.id}: topic "${t}" is not a research direction id`),
  ),
);
[...(research?.directions ?? []), ...(research?.completed ?? [])].forEach((t) => {
  need(t, ["id", "title", "summary"], `research.json topic ${t.id ?? ""}`);
  if (t.image?.src) publicFile(t.image.src, `research.json topic ${t.id}`);
  (t.relatedPublications ?? []).forEach(
    (id) =>
      !pubIds.has(id) && errors.push(`research.json topic ${t.id}: unknown publication "${id}"`),
  );
});

// Simple lists
const lists = {
  "news.json": ["id", "date", "text"],
  "talks.json": ["id", "category", "event"],
  "awards.json": ["id", "category", "title", "organization"],
  "visits.json": ["id", "type", "host", "country"],
  "projects.json": ["id", "status", "title"],
};
const data = {};
for (const [file, keys] of Object.entries(lists)) {
  const list = read(`${D}/${file}`) ?? [];
  data[file] = list;
  uniqueIds(list, file);
  list.forEach((item, i) => {
    const w = `${file}[${i}] ${item.id ?? ""}`;
    need(item, keys, w);
    for (const k of ["date", "endDate", "start", "end"])
      if (item[k] && !DATE.test(item[k]))
        errors.push(`${w}: ${k} must be YYYY, YYYY-MM or YYYY-MM-DD`);
    if (item.slides) publicFile(item.slides, w);
    for (const k of ["title", "text", "host"])
      if (item[k] !== undefined && !isText(item[k]))
        errors.push(`${w}: ${k} must be text or {en,uz,ru}`);
  });
}
for (const n of data["news.json"])
  if (n.publication && !pubIds.has(n.publication))
    errors.push(`news ${n.id}: unknown publication "${n.publication}"`);

// Teaching
const teaching = read(`${D}/teaching.json`);
(teaching?.courses ?? []).forEach((c, i) => {
  need(c, ["id", "title", "level", "status"], `teaching.json courses[${i}]`);
  if (c.syllabus) publicFile(c.syllabus, `course ${c.id}`);
  [...(c.materials ?? []), ...(c.links ?? [])].forEach((m) => publicFile(m.url, `course ${c.id}`));
});
(teaching?.lectureNotes ?? []).forEach((n) => publicFile(n.url, "lecture note"));
const students = read(`${D}/students.json`);
(students?.students ?? []).forEach((s, i) => {
  need(s, ["name", "category", "status"], `students.json[${i}]`);
  if (s.photo) publicFile(s.photo, `student ${s.name}`);
});
for (const f of ["biography.json", "cv.json", "navigation.json"]) read(`${D}/${f}`);

// Photo events
const PHOTO_DIR = "src/content/photos";
const slugs = new Set();
const CATS = [
  "conference",
  "research-visit",
  "collaboration",
  "workshop-seminar",
  "university",
  "award",
  "group-meeting",
  "milestone",
  "graduation",
  "memorable",
];
for (const file of fs.existsSync(PHOTO_DIR)
  ? fs.readdirSync(PHOTO_DIR).filter((f) => f.endsWith(".json"))
  : []) {
  const e = read(path.join(PHOTO_DIR, file));
  if (!e) continue;
  const w = `photos/${file}`;
  const slug = e.slug || file.replace(/\.json$/, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    errors.push(`${w}: slug "${slug}" must be lowercase-with-dashes`);
  if (slugs.has(slug)) errors.push(`${w}: duplicate slug "${slug}"`);
  slugs.add(slug);
  need(e, ["title", "date", "category", "cover"], w);
  if (e.date && !DATE.test(e.date)) errors.push(`${w}: date must be YYYY-MM-DD`);
  if (e.year && e.date && String(e.year) !== e.date.slice(0, 4))
    warnings.push(`${w}: year ${e.year} differs from date ${e.date}`);
  if (e.category && !CATS.includes(e.category))
    errors.push(`${w}: unknown category "${e.category}"`);
  publicFile(e.cover, w);
  (e.images ?? []).forEach((img, i) => {
    publicFile(img.src, `${w} image ${i + 1}`);
    if (!textEn(img.alt)) warnings.push(`${w} image ${i + 1}: missing alternative text`);
  });
}
for (const v of data["visits.json"])
  (v.photoEvents ?? []).forEach(
    (s) => !slugs.has(s) && errors.push(`visit ${v.id}: unknown photo event "${s}"`),
  );

for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`);
  console.error(`\n${errors.length} error(s) found.`);
  process.exit(1);
}
console.log(
  `Content OK (${pubs.length} publications, ${slugs.size} photo events, ${warnings.length} warning(s)).`,
);

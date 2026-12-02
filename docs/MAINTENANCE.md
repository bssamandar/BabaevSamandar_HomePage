# Content maintenance guide

You can update the website in three ways — pick whichever is most comfortable:

1. **Browser editor** at `https://<your-site>/admin/` — forms, photo upload/delete, no code.
2. **GitHub web interface** — open a JSON file on github.com, click ✏️ _Edit_, _Commit changes_.
3. **Locally** — edit files in a code editor, run `npm run dev` to preview, then `git push`.

Every commit to the `main` branch automatically rebuilds and redeploys the site (Vercel or
GitHub Pages) within a few minutes. Before publishing, `npm run validate` (also run in CI)
checks the content for mistakes such as missing files or wrong dates.

---

## Basics of the data files

- All content is in `src/data/*.json` and `src/content/photos/*.json`.
- **Translations:** any text can be one string (used for all languages) or
  `{ "en": "…", "uz": "…", "ru": "…" }`. A missing language falls back to English.
- **Drafts:** add `"draft": true` to hide an entry on the live site (it is still visible in
  `npm run dev`). Remove it (or set `false`) to publish.
- **Dates:** `YYYY-MM-DD`, `YYYY-MM` or `YYYY`.
- **Files:** paths start at `public/`, e.g. a file stored at
  `public/documents/cv.pdf` is written as `/documents/cv.pdf`.
- **Markdown** (bold `**x**`, italic `*x*`, links `[text](url)`, lists) is allowed in
  biography/research texts. **Mathematics:** `$x^2$` inline, and display formulas with `$$` on
  their own lines:

  ```
  $$
  \int_0^1 f(x)\,dx \approx \sum_{k=0}^N C_k f(x_k)
  $$
  ```

In JSON, a line break inside text is written as `\n` and a backslash as `\\`
(so `\int` becomes `\\int`). The browser editor does this for you.

---

## Editing in the browser (/admin)

One-time setup (after the repository is on GitHub):

1. On GitHub: **Settings (your profile) → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token**.
   - Repository access: _Only select repositories_ → this website repository.
   - Permissions → Repository permissions → **Contents: Read and write**.
   - Copy the token (keep it private; never commit it).
2. Open `https://<your-site>/admin/`, choose **Sign In Using Access Token**, paste the token.
3. If you renamed the repository, update `cms.repo` in `src/data/site.json` and run
   `node scripts/build-cms-config.mjs`.

Then:

- **Photo events** → _New Photo event_ → fill in title (EN/UZ/RU), date, year, category, upload a
  cover and photos in _Images_ → _Save_. Uploaded photos are converted to WebP, resized and stripped
  of camera/GPS metadata automatically.
- **Delete a photo:** open the event, remove the item from _Images_, save. To delete the image
  file itself, use the _Assets_ section of the editor.
- **Delete an event:** open it → ⋮ menu → _Delete_.
- **Academic records** (publications, news, talks, awards, visits, projects) and **Pages**
  (profile, biography, research, teaching, students, CV, site settings) work the same way.

You can also choose **Work with Local Repository** to edit a cloned copy on your computer
(Chrome/Edge), then push with Git.

---

## Common tasks

### Update profile information and academic links

`src/data/profile.json` (editor: _Pages → Profile & contact_). Links under `links` that are
empty are hidden automatically. Example:

```json
"links": {
  "googleScholar": "https://scholar.google.com/citations?user=XXXX",
  "orcid": "https://orcid.org/0000-0002-1511-0945",
  "university": "https://…",
  "email": "name@university.uz"
}
```

Profile photo: put the image at `public/images/profile.webp` and set `"photo": "/images/profile.webp"`
(portrait, about 4:5, at least 640 px wide).

### Add a publication

Add an object at the top of `src/data/publications.json`:

```json
{
  "id": "babaev2026quadrature",
  "type": "journal",
  "title": "Paper title",
  "authors": ["S. Babaev", "A. Coauthor"],
  "year": 2026,
  "venue": "Journal name",
  "volume": "12",
  "issue": "3",
  "pages": "1–20",
  "doi": "10.xxxx/xxxxx",
  "url": "https://publisher.com/article",
  "pdf": "/documents/papers/babaev2026quadrature.pdf",
  "abstract": "Optional abstract, $LaTeX$ allowed.",
  "keywords": ["quadrature", "splines"],
  "topics": ["quadrature-cubature"],
  "selected": true,
  "indexing": ["Scopus"]
}
```

`type`: journal, conference, book, chapter, preprint, monograph, other.
`topics` uses the IDs of research directions in `research.json`.
`selected: true` shows it on the homepage. BibTeX is generated automatically unless you add a
`"bibtex"` field. Upload a PDF only if you have the right to share that version.
Counts, year groups and filters update automatically. Your name is highlighted using the
variants listed in `profile.json → authorNameVariants`.

### Import publications from BibTeX

Export a `.bib` file (e.g. from Scopus, ORCID or Google Scholar) and run:

```bash
npm run import-bibtex -- my-publications.bib
```

Entries are added as drafts (`"draft": true`) so you can check them first; add `--publish` to
publish immediately or `--replace` to replace the whole list.

### Add a news announcement

Add to `src/data/news.json`:

```json
{
  "id": "2026-12-paper",
  "date": "2026-12-01",
  "category": "publication",
  "text": {
    "en": "New paper published in …",
    "uz": "… jurnalida yangi maqola chop etildi",
    "ru": "Опубликована новая статья в …"
  },
  "publication": "babaev2026quadrature"
}
```

Categories: publication, conference, award, visit, project, appointment, university.
Optional links: `url`, `publication` (id), `project` (id), `photoEvent` (slug).
The newest items (number set in `site.json → homepageNewsCount`) appear on the homepage.

### Create a new course

Add to `courses` in `src/data/teaching.json`:

```json
{
  "id": "numerical-analysis-2026",
  "title": { "en": "Numerical Analysis", "uz": "Sonli tahlil", "ru": "Численный анализ" },
  "code": "MATH-301",
  "level": "undergraduate",
  "status": "current",
  "academicYear": "2026–2027",
  "semester": { "en": "Fall", "uz": "Kuzgi", "ru": "Осенний" },
  "description": "…",
  "syllabus": "/documents/teaching/math301-syllabus.pdf",
  "materials": [{ "label": "Lecture 1", "url": "/documents/teaching/math301-lecture01.pdf" }]
}
```

Move it to past courses later by changing `"status": "past"`.

### Add a research project

Add to `src/data/projects.json`: `id`, `status` (`ongoing`/`completed`), `title`, `description`,
`funder`, `grantNumber`, `pi`, `members`, `start`, `end`, `outcomes`, `relatedPublications`, `url`.

### Update academic activities

- Talks: `src/data/talks.json` (`category`: invited, conference, seminar, workshop, keynote,
  organization; grouped by year automatically).
- Awards: `src/data/awards.json` (`category`: scholarship, award, honor, fellowship,
  recognition, certificate).
- Visits: `src/data/visits.json` (link photos with `"photoEvents": ["event-slug"]`).
- Biography timeline: `src/data/biography.json`.
- Students: `src/data/students.json` (publish names/photos only with the student's consent).

### Upload a photo event

**With the browser editor:** see above.

**Manually:**

1. Optimise the photos (WebP, resized, metadata removed):
   ```bash
   npm run optimize-photos -- ~/Pictures/seminar 2026 research-seminar
   ```
   This creates `public/photos/2026/research-seminar/cover.webp`, `photo-01.webp`, … and prints the
   `images` list.
2. Create `src/content/photos/research-seminar.json`:

   ```json
   {
     "id": "research-seminar",
     "slug": "research-seminar",
     "year": 2026,
     "title": {
       "en": "International Research Seminar",
       "uz": "Xalqaro ilmiy seminar",
       "ru": "Международный научный семинар"
     },
     "date": "2026-05-15",
     "location": {
       "en": "Tashkent, Uzbekistan",
       "uz": "Toshkent, O‘zbekiston",
       "ru": "Ташкент, Узбекистан"
     },
     "institution": "Tashkent International University",
     "category": "workshop-seminar",
     "description": { "en": "Academic discussions on numerical analysis." },
     "cover": "/photos/2026/research-seminar/cover.webp",
     "images": [
       {
         "src": "/photos/2026/research-seminar/photo-01.webp",
         "alt": { "en": "Research presentation during the seminar" },
         "caption": { "en": "Scientific presentation" }
       }
     ]
   }
   ```

Categories: conference, research-visit, collaboration, workshop-seminar, university, award,
group-meeting, milestone, graduation, memorable. Year sections, filters and the event page are
generated automatically — no code changes needed. Only publish photos you are authorised to
share, and always write alternative text (`alt`).

### Replace the CV

Put the PDF at `public/documents/cv.pdf` and set `"cvPdf": "/documents/cv.pdf"` in
`src/data/site.json`. The “Download CV” buttons appear only when this is set. Also update
`"lastUpdated"`.

### Translate interface text

Menu labels and other interface words are in `src/i18n/dictionaries.ts` (en/uz/ru).

---

## Uploading via the GitHub web interface

- **Edit a file:** open it on github.com → ✏️ → edit → _Commit changes_ (directly to `main`).
- **Upload photos/PDFs:** open the target folder (e.g. `public/photos/2026/`) → _Add file → Upload
  files_. To create a new folder, type `event-slug/` in the file name when creating a file.
- **Check the result:** the _Actions_ tab (or Vercel dashboard) shows the build; a red ✗ means
  `npm run validate` found a problem — open the log to see the exact message.

# Samandar Babaev — Academic Homepage

Academic personal website for **Samandar Babaev** (Associate Professor, Head of the Department of
Exact Sciences and Digital Technologies, Tashkent International University). Available in
**English, Uzbek and Russian** with a language switcher on every page.

Built with Next.js (App Router, static export), TypeScript (strict), Tailwind CSS, KaTeX and
Lucide icons. No server, database or paid service is needed: the build produces plain HTML in
`out/` that can be hosted for free on **Vercel** or **GitHub Pages**.

- Content is stored in simple JSON files (`src/data/`, `src/content/photos/`).
- Content can be edited **in the browser** at `/admin/` (free Sveltia CMS, commits to GitHub).
- Every commit to `main` rebuilds and redeploys the site automatically.

➡️ **How to edit content:** [docs/MAINTENANCE.md](docs/MAINTENANCE.md) ·
**O‘zbekcha qo‘llanma:** [docs/TAHRIRLASH-UZ.md](docs/TAHRIRLASH-UZ.md) ·
**Test report:** [docs/TEST-REPORT.md](docs/TEST-REPORT.md)

## Pages

| Page                          | URL (English)                       | Data file                                        |
| ----------------------------- | ----------------------------------- | ------------------------------------------------ |
| Home                          | `/en/`                              | `profile.json`, `news.json`, `publications.json` |
| Biography                     | `/en/biography/`                    | `biography.json`                                 |
| Research                      | `/en/research/`                     | `research.json`                                  |
| Publications                  | `/en/publications/`                 | `publications.json`                              |
| Teaching                      | `/en/teaching/`                     | `teaching.json`                                  |
| Students                      | `/en/students/`                     | `students.json`                                  |
| Projects                      | `/en/projects/`                     | `projects.json`                                  |
| Talks & Conferences           | `/en/talks/`                        | `talks.json`                                     |
| Awards & Honors               | `/en/awards/`                       | `awards.json`                                    |
| Academic Visits               | `/en/visits/`                       | `visits.json`                                    |
| Photos (+ one page per event) | `/en/photos/`, `/en/photos/<slug>/` | `src/content/photos/*.json`                      |
| News archive                  | `/en/news/`                         | `news.json`                                      |
| Curriculum Vitae              | `/en/cv/`                           | `cv.json` + all of the above                     |
| Contact                       | `/en/contact/`                      | `profile.json` → `contact`                       |

Uzbek and Russian versions live at `/uz/...` and `/ru/...`. The site root `/` sends visitors to
their saved or browser language (English by default).

## Run locally

Requirements: Node.js 20.9+ (22 recommended) and npm.

```bash
npm install
npm run dev          # http://localhost:3000 — draft/sample entries are visible here
npm run build        # static site in out/ — drafts are hidden
npm start            # serve out/ locally
```

Full check (what CI runs):

```bash
npm test             # validate content → typecheck → lint → build → check links
```

Preview a production build _with_ draft entries: `NEXT_PUBLIC_SHOW_DRAFTS=true npm run build`.

## Project structure

```text
├── src/
│   ├── app/                    # Routes: /[locale]/<page>, sitemap, robots, 404, root redirect
│   ├── components/
│   │   ├── layout/             # Header, navigation, language switcher, theme toggle, footer, sidebar
│   │   ├── academic/           # Publications, timeline, research topics, news, Markdown/KaTeX …
│   │   └── gallery/            # Photo archive, event grid, lightbox
│   ├── data/                   # ✏️ Editable content (JSON)
│   ├── content/photos/         # ✏️ One JSON file per photo event
│   ├── i18n/                   # Languages + interface text (en/uz/ru)
│   ├── lib/                    # Data loading, SEO, formatting, BibTeX, Markdown
│   └── types/                  # TypeScript interfaces for all content
├── public/
│   ├── admin/                  # Browser editor (Sveltia CMS)
│   ├── images/                 # Profile photo, Open Graph image
│   ├── photos/<year>/<slug>/   # Photo archive
│   └── documents/              # CV, papers, teaching material, slides (PDF)
├── scripts/                    # validate, check-links, import-bibtex, optimize-photos, CMS config
├── docs/                       # Maintenance guide (EN/UZ), test report
├── .github/workflows/          # CI + GitHub Pages deployment
└── next.config.ts
```

## Draft entries and sample data

Any entry can have `"draft": true`. Drafts are shown (with a “Draft” label) only in `npm run dev`
and are **never** published. The repository ships with clearly marked `[SAMPLE]` drafts so you
can see how each section looks; replace them with real information or delete them.
Sample photos are in `public/photos/_samples/` (delete the folder once real events exist).

Only verified information is published. Sections with no published entries are hidden, or show a
short “being updated” note.

## Deployment

### Option A — Vercel (recommended for a private repository)

1. Sign in at <https://vercel.com> with GitHub (the free **Hobby** plan is for personal,
   non-commercial projects — see Vercel's [fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines)).
2. **Add New… → Project → Import** this repository. Vercel detects Next.js automatically; keep the
   default build settings (`npm run build`, output handled by Next.js).
3. Optional: add the environment variable `NEXT_PUBLIC_SITE_URL` = your final URL
   (e.g. `https://samandar-babaev.vercel.app` or a custom domain) so canonical links and the sitemap
   use it. No other variables are needed.
4. Deploy. Every push to `main` redeploys; pull requests and other branches get preview URLs.
5. Custom domain: Project → Settings → Domains → Add.

### Option B — GitHub Pages

GitHub Pages is free for **public** repositories (private repositories need a paid plan).

1. Repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main` (or run the _Deploy to GitHub Pages_ workflow manually from the _Actions_ tab).
   Optional repository variables: `SITE_URL` for a custom domain; `DISABLE_GITHUB_PAGES` = `true`
   turns the Pages deployment off (e.g. if you switch to Vercel).

This repository is served at <https://bssamandar.github.io/BabaevSamandar_HomePage/>.

The workflow sets the base path automatically: empty for a user site
(`<user>.github.io`), `/<repo>` for a project site (`<user>.github.io/<repo>`).
All links, images, PDFs and photos respect that base path.

### Option C — Cloudflare Pages (alternative)

Create a Pages project from the repository with build command `npm run build` and output
directory `out`.

Use **one** canonical production domain (set `NEXT_PUBLIC_SITE_URL` / `siteUrl` in
`src/data/site.json`) to avoid duplicate indexing.

## Browser editor (/admin)

`/admin/` opens [Sveltia CMS](https://github.com/sveltia/sveltia-cms) — a free, open-source,
Git-based editor. It edits the same JSON files and uploads photos/PDFs directly to the GitHub
repository, which triggers a redeploy. Sign in with **“Sign In Using Access Token”** and a GitHub
fine-grained personal access token limited to this repository with _Contents: Read and write_.
Details: [docs/MAINTENANCE.md](docs/MAINTENANCE.md#editing-in-the-browser-admin).

The editor's field definitions are generated by `node scripts/build-cms-config.mjs` (re-run it
after changing the content structure or the repository name in `src/data/site.json`).

## License

Website **source code**: MIT (see `LICENSE`). Academic texts, photographs, CV and publication
files are **not** covered by the MIT license and remain under their respective copyrights.

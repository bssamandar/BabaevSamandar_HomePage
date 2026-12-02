# Test and validation report

Date: 2 December 2026 · Next.js 16.4.6 · React 19.3 · Node.js 22 · Chromium (Playwright)

All results below come from commands that were actually run on the final code.

## Automated checks (`npm test`)

| Check | Command | Result |
| --- | --- | --- |
| Content validation | `npm run validate` | ✅ Content OK (0 errors, 0 warnings) |
| TypeScript (strict) | `npm run typecheck` | ✅ No errors |
| ESLint (next/core-web-vitals + TypeScript) | `npm run lint` | ✅ No errors or warnings |
| Prettier | `npx prettier --check .` | ✅ All files formatted |
| Production build (static export) | `npm run build` | ✅ 50 static pages generated in `out/` |
| Internal links & assets | `npm run check-links` | ✅ 1,952 links/assets on 50 pages, none broken |
| Base path (`/academic-homepage`, GitHub project site) | build + `check-links` | ✅ 2,212 links/assets on 53 pages, none broken |
| Drafts hidden in production | search `out/` for `[SAMPLE]` | ✅ No sample entries in the production build |
| BibTeX import | `npm run import-bibtex -- test.bib` | ✅ Authors, DOI (normalised), pages, BibTeX parsed correctly |
| Editor configuration | Sveltia CMS JSON schema (ajv) | ✅ `public/admin/config.yml` is valid |

## Browser tests (Playwright, Chromium)

Run against the static build served from `out/` (with draft samples enabled so that
publications and photo features have data to test).

| Test | Result |
| --- | --- |
| Desktop (1280 px) and mobile (390 px) screenshots of home, research, publications, photos, event page, CV, biography in EN/UZ/RU | ✅ Inspected; header was reworked after the first round (two-row header so long Uzbek/Russian menus fit) |
| Mobile: no horizontal overflow | ✅ |
| Mobile menu opens, and closes after navigating | ✅ |
| "Activities" dropdown (click, Esc, arrow keys) | ✅ |
| Publications: year filter (3 → 1), keyword search (3 → 1) | ✅ |
| Copy BibTeX writes to clipboard | ✅ (`@article{sample-2025-journal, …`) |
| Owner's name highlighted in author list | ✅ |
| Photo lightbox: open, → next ("2 of 3"), Esc closes, focus returns to the gallery | ✅ |
| Language switcher keeps the current page (EN research → RU research) and updates `<html lang>` | ✅ |
| Root `/` redirects by browser language (ru-RU → `/ru/`) | ✅ |
| Dark mode toggle | ✅ |
| Display maths (KaTeX) renders as block formulas | ✅ (fixed after first screenshot) |
| JavaScript console errors | ✅ None |
| Base-path site: pages, photos and language switch under `/academic-homepage/` | ✅ No 404s |
| `/admin/` editor loads and shows "Sign In Using Access Token" | ✅ (CDN script served locally in the test sandbox) |

## Accessibility

axe-core 4 (WCAG 2 A/AA + best practices) on 16 pages (all sections; EN/UZ/RU home), in light
and dark mode: **0 violations**.

Also implemented: skip link, landmark roles, one `h1` per page, `aria-current` on the active
menu item, keyboard-operable dropdown and lightbox with focus trap, visible focus outlines,
`prefers-reduced-motion` support, alternative text on all images.

## Not tested here

- **Lighthouse** scores were not measured (Lighthouse is not installed in this environment).
  The site is fully static, uses system fonts (no web-font download), lazy-loads images and
  ships JavaScript only for the menu, filters and lightbox, so good scores are expected —
  run Lighthouse in Chrome DevTools after deployment to confirm.
- **Signing in to `/admin/` and saving** needs the real GitHub repository and a token, so it
  could not be tested before the repository exists.
- **Live deployment** (Vercel / GitHub Pages) — see the final summary for status.
- Real-device testing on iOS Safari / Android was not possible; layouts were checked in
  Chromium at desktop and phone sizes.

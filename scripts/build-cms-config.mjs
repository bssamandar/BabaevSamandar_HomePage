// Generates public/admin/config.yml for the browser editing panel (Sveltia CMS).
// Run after changing the content structure:  node scripts/build-cms-config.mjs
// The repository/branch come from src/data/site.json ("cms").
import crypto from "node:crypto";
import fs from "node:fs";

const site = JSON.parse(fs.readFileSync("src/data/site.json", "utf8"));

// ---- field helpers -------------------------------------------------------
const str = (name, label, extra = {}) => ({
  name,
  label,
  widget: "string",
  required: false,
  ...extra,
});
const text = (name, label, extra = {}) => ({
  name,
  label,
  widget: "text",
  required: false,
  ...extra,
});
const num = (name, label, extra = {}) => ({
  name,
  label,
  widget: "number",
  value_type: "int",
  required: false,
  ...extra,
});
const bool = (name, label, extra = {}) => ({
  name,
  label,
  widget: "boolean",
  required: false,
  ...extra,
});
const select = (name, label, options, extra = {}) => ({
  name,
  label,
  widget: "select",
  options,
  ...extra,
});
const strList = (name, label) => ({ name, label, widget: "list", required: false });
const image = (name, label, extra = {}) => ({
  name,
  label,
  widget: "image",
  required: false,
  ...extra,
});
const file = (name, label, folder = "/public/documents", extra = {}) => ({
  name,
  label,
  widget: "file",
  required: false,
  media_folder: folder,
  public_folder: folder.replace("/public", ""),
  ...extra,
});
const draft = bool("draft", "Hide on the live site (draft)", { default: false });
const date = (name, label, extra = {}) =>
  str(name, label, {
    hint: "Format: YYYY-MM-DD (or YYYY-MM / YYYY)",
    pattern: ["^\\d{4}(-\\d{2}(-\\d{2})?)?$", "Use YYYY, YYYY-MM or YYYY-MM-DD"],
    ...extra,
  });

/** A text that has English, Uzbek and Russian versions. */
const loc = (name, label, kind = "string", { requiredEn = false, ...extra } = {}) => ({
  name,
  label,
  widget: "object",
  // An object with a required English text must itself be required, otherwise the
  // editor can save it as empty (null).
  required: requiredEn,
  collapsed: false,
  ...extra,
  fields: [
    { name: "en", label: "English", widget: kind, required: requiredEn },
    { name: "uz", label: "O‘zbekcha", widget: kind, required: false },
    { name: "ru", label: "Русский", widget: kind, required: false },
  ].map((f) =>
    kind === "markdown"
      ? { ...f, buttons: ["bold", "italic", "link", "bulleted-list", "numbered-list", "quote"] }
      : f,
  ),
});
const linkList = (name, label, upload = false) => ({
  name,
  label,
  widget: "list",
  required: false,
  summary: "{{fields.url}}",
  fields: [
    loc("label", "Label", "string", { requiredEn: true }),
    upload
      ? // Upload the PDF here so the link always points to an existing file.
        file("url", "File (upload a PDF)", "/public/documents/teaching", { required: true })
      : str("url", "Web address (https://…) or file path", { required: true }),
  ],
});
const timeline = (name, label) => ({
  name,
  label,
  widget: "list",
  required: false,
  summary: "{{fields.title.en}}",
  fields: [
    draft,
    loc("period", "Period (e.g. 2019 – 2022)"),
    loc("title", "Title"),
    loc("organization", "Organization"),
    loc("location", "Location"),
    loc("description", "Description", "text"),
  ],
});

const pubTypes = [
  "journal",
  "conference",
  "book",
  "chapter",
  "preprint",
  "monograph",
  "software",
  "other",
];
const photoCats = [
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

const dataFile = (name, label, path, fields, extra = {}) => ({
  name,
  label,
  file: `src/data/${path}`,
  format: "json",
  fields,
  ...extra,
});
const rootList = (label, summary, fields, extra = {}) => [
  { name: "items", label, widget: "list", root: true, summary, fields, ...extra },
];

const config = {
  backend: {
    name: "github",
    repo: site.cms.repo,
    branch: site.cms.branch,
    // Sign in with a GitHub access token (OAuth would need a separate auth server).
    auth_methods: ["token"],
    commit_messages: {
      create: "Content: create {{collection}} “{{slug}}”",
      update: "Content: update {{collection}} “{{slug}}”",
      delete: "Content: delete {{collection}} “{{slug}}”",
      uploadMedia: "Content: upload “{{path}}”",
      deleteMedia: "Content: delete “{{path}}”",
    },
  },
  media_folder: "/public/images",
  public_folder: "/images",
  site_url: site.siteUrl,
  display_url: site.siteUrl,
  media_libraries: {
    default: {
      config: {
        // Uploaded photos are converted to WebP, resized and stripped of camera metadata.
        transformations: {
          raster_image: { format: "webp", quality: 85, width: 2400, height: 2400 },
        },
      },
    },
  },
  collections: [
    {
      name: "photos",
      label: "Photo events",
      label_singular: "Photo event",
      description:
        "One entry per academic event. Upload photos in the Images list; remove an item to delete a photo from the event.",
      folder: "src/content/photos",
      extension: "json",
      format: "json",
      create: true,
      delete: true,
      slug: "{{fields.slug}}",
      identifier_field: "slug",
      summary: "{{fields.date}} — {{fields.title.en}}",
      sortable_fields: ["date", "year"],
      media_folder: "/public/photos/uploads",
      public_folder: "/photos/uploads",
      fields: [
        draft,
        str("slug", "URL slug (lowercase-with-dashes, unique)", {
          required: true,
          pattern: ["^[a-z0-9]+(-[a-z0-9]+)*$", "Lowercase letters, digits and dashes only"],
        }),
        str("id", "ID (same as slug)", { required: false }),
        num("year", "Year", { required: true }),
        date("date", "Date", { required: true }),
        date("endDate", "End date (optional)"),
        loc("title", "Title", "string", { requiredEn: true }),
        loc("location", "Location (city, country)"),
        loc("institution", "Institution"),
        select("category", "Category", photoCats, { required: true }),
        loc("description", "Short description", "text"),
        loc("details", "Detailed description (Markdown)", "markdown"),
        image("cover", "Cover photo", { required: true }),
        {
          name: "images",
          label: "Images",
          label_singular: "Image",
          widget: "list",
          required: false,
          summary: "{{fields.src}}",
          fields: [
            image("src", "Photo", { required: true }),
            loc("alt", "Alternative text (describe the photo)"),
            loc("caption", "Caption"),
          ],
        },
        linkList("links", "Related links"),
      ],
    },
    {
      name: "lists",
      label: "Academic records",
      editor: { preview: false },
      files: [
        dataFile(
          "publications",
          "Publications",
          "publications.json",
          rootList("Publications", "{{fields.year}} — {{fields.title}}", [
            draft,
            str("id", "ID (unique, e.g. babaev2024quadrature)", { required: true }),
            select("type", "Type", pubTypes, { default: "journal" }),
            str("title", "Title", { required: true }),
            {
              name: "authors",
              label: "Authors (one per line/comma)",
              widget: "list",
              required: true,
            },
            num("year", "Year", { required: true }),
            str("venue", "Journal / conference / series"),
            str("publisher", "Publisher"),
            str("volume", "Volume"),
            str("issue", "Issue"),
            str("pages", "Pages"),
            str("doi", "DOI (e.g. 10.1000/xyz123)"),
            str("url", "Publisher URL"),
            file("pdf", "PDF (only authorized copies)", "/public/documents/papers"),
            text("abstract", "Abstract (LaTeX allowed: $x^2$)"),
            {
              name: "bibtex",
              label: "BibTeX (optional; generated automatically if empty)",
              widget: "code",
              default_language: "bibtex",
              output_code_only: true,
              allow_language_selection: false,
              required: false,
            },
            strList("keywords", "Keywords"),
            {
              name: "topics",
              label: "Research topics (IDs from the Research page)",
              widget: "list",
              required: false,
              hint: "quadrature-cubature, approximation-splines, differential-integral-equations, computed-tomography",
            },
            bool("selected", "Selected publication (shown on homepage)"),
            strList("indexing", "Indexing (e.g. Scopus, Web of Science)"),
            str("quartile", "Verified quartile (e.g. Q1, Scopus 2024)"),
          ]),
        ),
        dataFile(
          "news",
          "News",
          "news.json",
          rootList("News", "{{fields.date}} — {{fields.text.en}}", [
            draft,
            str("id", "ID (unique)", { required: true }),
            date("date", "Date", { required: true }),
            select("category", "Category", [
              "publication",
              "conference",
              "award",
              "visit",
              "project",
              "appointment",
              "university",
            ]),
            loc("text", "Text", "text", { requiredEn: true }),
            str("url", "Link (optional)"),
            str("publication", "Related publication ID"),
            str("project", "Related project ID"),
            str("photoEvent", "Related photo event slug"),
          ]),
        ),
        dataFile(
          "talks",
          "Talks & conferences",
          "talks.json",
          rootList("Talks", "{{fields.date}} — {{fields.title.en}}", [
            draft,
            str("id", "ID", { required: true }),
            select("category", "Category", [
              "invited",
              "conference",
              "seminar",
              "workshop",
              "keynote",
              "organization",
            ]),
            loc("title", "Presentation title (optional)"),
            loc("event", "Event name"),
            date("date", "Date (empty = regular seminar)"),
            date("endDate", "End date"),
            loc("venue", "Venue (city, country)"),
            loc("abstract", "Abstract", "text"),
            file("slides", "Slides (PDF)", "/public/documents/talks"),
            str("url", "Event website"),
          ]),
        ),
        dataFile(
          "awards",
          "Awards & honors",
          "awards.json",
          rootList("Awards", "{{fields.year}} — {{fields.title.en}}", [
            draft,
            str("id", "ID", { required: true }),
            select("category", "Category", [
              "scholarship",
              "award",
              "honor",
              "fellowship",
              "recognition",
              "certificate",
            ]),
            loc("title", "Award name"),
            loc("organization", "Awarding organization"),
            num("year", "Year"),
            loc("description", "Short description", "text"),
          ]),
        ),
        dataFile(
          "visits",
          "Academic visits",
          "visits.json",
          rootList("Visits", "{{fields.host.en}}", [
            draft,
            str("id", "ID", { required: true }),
            select("type", "Type", ["visit", "internship", "visiting-position", "collaboration"]),
            loc("host", "Host university"),
            loc("country", "Country"),
            loc("city", "City"),
            loc("department", "Host department"),
            date("start", "Start"),
            date("end", "End"),
            loc("purpose", "Purpose", "text"),
            loc("activities", "Research activities", "text"),
            loc("outcomes", "Academic outcomes", "text"),
            strList("photoEvents", "Related photo event slugs"),
            strList("relatedPublications", "Related publication IDs"),
            str("url", "Website"),
          ]),
        ),
        dataFile(
          "projects",
          "Research projects",
          "projects.json",
          rootList("Projects", "{{fields.title.en}}", [
            draft,
            str("id", "ID", { required: true }),
            select("status", "Status", ["ongoing", "completed"]),
            loc("title", "Title"),
            loc("description", "Description", "text"),
            loc("funder", "Funding organization"),
            str("grantNumber", "Grant number"),
            str("pi", "Principal investigator"),
            strList("members", "Members"),
            date("start", "Start"),
            date("end", "End"),
            loc("outcomes", "Outcomes", "text"),
            strList("relatedPublications", "Related publication IDs"),
            str("url", "Project website"),
          ]),
        ),
      ],
    },
    {
      name: "pages",
      label: "Pages",
      editor: { preview: false },
      files: [
        dataFile("profile", "Profile & contact", "profile.json", [
          loc("name", "Full name"),
          strList("authorNameVariants", "Name spellings to highlight in author lists"),
          loc("degree", "Academic degree"),
          loc("position", "Academic position"),
          loc("administrativePosition", "Administrative position"),
          loc("department", "Department"),
          loc("institution", "Institution"),
          loc("researchField", "Research field"),
          image("photo", "Profile photo (portrait, authorized)"),
          loc("shortBio", "Short biography (homepage)", "markdown"),
          {
            name: "researchInterests",
            label: "Research interests",
            widget: "list",
            summary: "{{fields.en}}",
            fields: [str("en", "English"), str("uz", "O‘zbekcha"), str("ru", "Русский")],
          },
          {
            name: "highlights",
            label: "Highlights",
            widget: "list",
            required: false,
            summary: "{{fields.en}}",
            fields: [str("en", "English"), str("uz", "O‘zbekcha"), str("ru", "Русский")],
          },
          {
            name: "identifiers",
            label: "Identifiers",
            widget: "object",
            fields: [
              str("orcid", "ORCID iD"),
              str("scopusAuthorId", "Scopus Author ID"),
              str("webOfScienceId", "Web of Science ResearcherID"),
            ],
          },
          {
            name: "links",
            label: "Academic profile links (leave empty to hide)",
            widget: "object",
            fields: [
              str("googleScholar", "Google Scholar URL"),
              str("orcid", "ORCID URL"),
              str("scopus", "Scopus URL"),
              str("webOfScience", "Web of Science URL"),
              str("researchGate", "ResearchGate URL"),
              str("github", "GitHub URL"),
              str("university", "University profile URL"),
              str("email", "Email shown with profile links"),
            ],
          },
          {
            name: "contact",
            label: "Contact page",
            widget: "object",
            fields: [
              str("email", "Institutional email (leave empty to hide)"),
              loc("office", "Office"),
              loc("university", "University"),
              loc("department", "Department"),
              loc("address", "Office address", "text"),
            ],
          },
        ]),
        dataFile("biography", "Biography", "biography.json", [
          loc("summary", "Professional summary", "markdown"),
          timeline("education", "Education"),
          timeline("appointments", "Academic appointments"),
          timeline("researchExperience", "Research experience"),
          timeline("collaborations", "International collaborations"),
          timeline("visitingPositions", "Visiting positions"),
          timeline("memberships", "Professional memberships"),
          timeline("service", "Academic service"),
        ]),
        dataFile("research", "Research", "research.json", [
          loc("overview", "Overview", "markdown"),
          ...["directions", "completed"].map((n) => ({
            name: n,
            label: n === "directions" ? "Current research directions" : "Completed research",
            widget: "list",
            required: false,
            summary: "{{fields.title.en}}",
            fields: [
              draft,
              str("id", "ID (used for publication topics)", { required: true }),
              loc("title", "Title"),
              loc("summary", "Summary", "text"),
              loc(
                "body",
                "Details (Markdown; LaTeX with $...$ and $$...$$ on separate lines)",
                "markdown",
              ),
              {
                name: "image",
                label: "Figure",
                widget: "object",
                required: false,
                fields: [
                  image("src", "Image"),
                  loc("alt", "Alternative text"),
                  loc("caption", "Caption"),
                ],
              },
              strList("keywords", "Keywords"),
              strList("relatedPublications", "Related publication IDs"),
            ],
          })),
          loc("methodology", "Research methodology", "markdown"),
          loc("collaborations", "International collaborations", "markdown"),
          {
            name: "openProblems",
            label: "Open research problems",
            widget: "list",
            required: false,
            summary: "{{fields.title.en}}",
            fields: [draft, loc("title", "Title"), loc("description", "Description", "text")],
          },
          {
            name: "studentTopics",
            label: "Ph.D./master's topics",
            widget: "list",
            required: false,
            summary: "{{fields.title.en}}",
            fields: [
              draft,
              select("level", "Level", ["phd", "masters"]),
              loc("title", "Title"),
              loc("description", "Description", "text"),
            ],
          },
        ]),
        dataFile("teaching", "Teaching", "teaching.json", [
          loc("summary", "Teaching overview (shown at the top of the Teaching page)", "text"),
          {
            name: "courses",
            label: "Courses",
            widget: "list",
            required: false,
            summary: "{{fields.code}} {{fields.title.en}}",
            fields: [
              draft,
              str("id", "ID", { required: true }),
              loc("title", "Course title"),
              str("code", "Course code"),
              select("level", "Level", ["undergraduate", "graduate"]),
              select("status", "Status", ["current", "past"]),
              str("academicYear", "Academic year (e.g. 2026–2027)"),
              loc("semester", "Semester"),
              loc("description", "Description", "text"),
              file("syllabus", "Syllabus (PDF)", "/public/documents/teaching"),
              linkList("materials", "Lecture materials", true),
              linkList("links", "Other links"),
            ],
          },
          {
            ...linkList("lectureNotes", "Lecture notes"),
            fields: [
              draft,
              loc("label", "Title"),
              file("url", "File or URL", "/public/documents/teaching"),
              loc("description", "Description", "text"),
            ],
          },
          {
            name: "textbooks",
            label: "Recommended textbooks",
            widget: "list",
            required: false,
            summary: "{{fields.title}}",
            fields: [
              draft,
              str("title", "Title"),
              str("authors", "Authors"),
              str("publisher", "Publisher"),
              str("year", "Year"),
              str("url", "URL"),
            ],
          },
          {
            ...linkList("resources", "Educational resources"),
            fields: [
              draft,
              loc("label", "Title"),
              str("url", "URL"),
              loc("description", "Description", "text"),
            ],
          },
        ]),
        dataFile("students", "Students", "students.json", [
          loc("opportunities", "Supervision opportunities", "markdown"),
          {
            name: "students",
            label: "Students",
            widget: "list",
            required: false,
            summary: "{{fields.name}}",
            fields: [
              draft,
              str("name", "Full name", { required: true }),
              select("category", "Category", ["phd", "masters", "undergraduate"]),
              select("status", "Status", ["current", "former"]),
              loc("program", "Program"),
              loc("topic", "Research topic"),
              str("period", "Supervision period"),
              loc("currentPosition", "Current position"),
              str("url", "Profile link"),
              image("photo", "Photo (only with permission)"),
            ],
          },
        ]),
        dataFile("cv", "CV details", "cv.json", [
          {
            name: "skills",
            label: "Professional skills",
            widget: "list",
            required: false,
            summary: "{{fields.en}}",
            fields: [str("en", "English"), str("uz", "O‘zbekcha"), str("ru", "Русский")],
          },
          {
            name: "languages",
            label: "Languages",
            widget: "list",
            required: false,
            summary: "{{fields.language.en}}",
            fields: [draft, loc("language", "Language"), loc("level", "Level")],
          },
          loc("teachingSummary", "Teaching experience summary", "text"),
        ]),
        dataFile("site", "Site settings", "site.json", [
          str("siteUrl", "Site URL (canonical)"),
          file("cvPdf", "CV PDF (download button appears when set)", "/public/documents"),
          date("lastUpdated", "Last updated"),
          num("homepageNewsCount", "Number of news items on homepage"),
          { name: "defaultLocale", label: "Default language", widget: "hidden" },
          { name: "locales", label: "Languages", widget: "hidden" },
          {
            name: "cms",
            label: "Editor settings",
            widget: "object",
            collapsed: true,
            fields: [str("repo", "GitHub repository (owner/name)"), str("branch", "Branch")],
          },
        ]),
      ],
    },
  ],
};

const header =
  "# Generated by scripts/build-cms-config.mjs — edit that script, not this file.\n# (JSON is valid YAML.)\n";
fs.writeFileSync("public/admin/config.yml", header + JSON.stringify(config, null, 2) + "\n");
console.log("Wrote public/admin/config.yml");

// Point the editor at a versioned config URL so browsers never keep using an
// old cached copy after the editor settings change.
const version = crypto
  .createHash("sha256")
  .update(fs.readFileSync("public/admin/config.yml"))
  .digest("hex")
  .slice(0, 10);
const indexPath = "public/admin/index.html";
const link = `<link href="config.yml?v=${version}" type="application/yaml" rel="cms-config-url" />`;
let index = fs.readFileSync(indexPath, "utf8");
index = /<link[^>]*rel="cms-config-url"[^>]*\/>/.test(index)
  ? index.replace(/<link[^>]*rel="cms-config-url"[^>]*\/>/, link)
  : index.replace("<title>", `${link}\n    <title>`);
fs.writeFileSync(indexPath, index);

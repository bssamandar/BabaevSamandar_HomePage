/**
 * Shared TypeScript interfaces for all editable content.
 *
 * Translatable text can be written either as a plain string (used for every language)
 * or as an object with one value per language: { "en": "...", "uz": "...", "ru": "..." }.
 * Missing languages fall back to English.
 */
export type Locale = "en" | "uz" | "ru";
export type LocalizedText = string | Partial<Record<Locale, string>>;

/** Fields shared by every list entry. `draft: true` hides the entry on the live site. */
export interface Entry {
  draft?: boolean;
}

export interface ProfileLinks {
  googleScholar?: string;
  orcid?: string;
  scopus?: string;
  webOfScience?: string;
  researchGate?: string;
  github?: string;
  university?: string;
  email?: string;
}

export interface Profile {
  name: LocalizedText;
  /** Name variants used to highlight the owner in publication author lists. */
  authorNameVariants: string[];
  degree: LocalizedText;
  position: LocalizedText;
  administrativePosition?: LocalizedText;
  department?: LocalizedText;
  institution: LocalizedText;
  researchField: LocalizedText;
  /** Path under /public, e.g. "/images/profile.webp". Empty = monogram placeholder. */
  photo?: string;
  shortBio: LocalizedText;
  researchInterests: LocalizedText[];
  highlights?: LocalizedText[];
  identifiers: { orcid?: string; scopusAuthorId?: string; webOfScienceId?: string };
  links: ProfileLinks;
  contact: {
    email?: string;
    office?: LocalizedText;
    university?: LocalizedText;
    department?: LocalizedText;
    address?: LocalizedText;
  };
}

export interface SiteConfig {
  siteUrl: string;
  defaultLocale: Locale;
  locales: Locale[];
  /** Path under /public to the CV PDF. Empty hides all CV download buttons. */
  cvPdf?: string;
  lastUpdated: string;
  homepageNewsCount: number;
  cms: { repo: string; branch: string };
}

export interface TimelineItem extends Entry {
  period?: LocalizedText;
  title: LocalizedText;
  organization?: LocalizedText;
  location?: LocalizedText;
  description?: LocalizedText;
}

export interface Biography {
  summary: LocalizedText;
  education: TimelineItem[];
  appointments: TimelineItem[];
  researchExperience: TimelineItem[];
  collaborations: TimelineItem[];
  visitingPositions: TimelineItem[];
  memberships: TimelineItem[];
  service: TimelineItem[];
}

export interface ResearchTopic extends Entry {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  /** Markdown with optional LaTeX ($...$ or $$...$$). */
  body?: LocalizedText;
  image?: { src: string; alt: LocalizedText; caption?: LocalizedText };
  keywords?: string[];
  relatedPublications?: string[];
}

export interface StudentTopic extends Entry {
  level: "phd" | "masters";
  title: LocalizedText;
  description?: LocalizedText;
}

export interface Research {
  overview: LocalizedText;
  directions: ResearchTopic[];
  completed: ResearchTopic[];
  methodology?: LocalizedText;
  collaborations?: LocalizedText;
  openProblems: (Entry & { title: LocalizedText; description?: LocalizedText })[];
  studentTopics: StudentTopic[];
}

export type PublicationType =
  "journal" | "conference" | "book" | "chapter" | "preprint" | "monograph" | "software" | "other";

export interface Publication extends Entry {
  id: string;
  type: PublicationType;
  title: string;
  authors: string[];
  year: number;
  venue?: string;
  publisher?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  url?: string;
  pdf?: string;
  abstract?: string;
  bibtex?: string;
  keywords?: string[];
  topics?: string[];
  selected?: boolean;
  indexing?: string[];
  /** Only enter a quartile that you have verified (e.g. "Q1 (Scopus, 2024)"). */
  quartile?: string;
}

export interface LinkItem {
  label: LocalizedText;
  url: string;
}

export interface Course extends Entry {
  id: string;
  title: LocalizedText;
  code?: string;
  level: "undergraduate" | "graduate";
  status: "current" | "past";
  academicYear?: string;
  semester?: LocalizedText;
  description?: LocalizedText;
  syllabus?: string;
  materials?: LinkItem[];
  links?: LinkItem[];
}

export interface Teaching {
  summary?: LocalizedText;
  courses: Course[];
  lectureNotes: (Entry & LinkItem & { description?: LocalizedText })[];
  textbooks: (Entry & {
    title: string;
    authors?: string;
    publisher?: string;
    year?: string;
    url?: string;
  })[];
  resources: (Entry & LinkItem & { description?: LocalizedText })[];
}

export interface Student extends Entry {
  name: string;
  category: "phd" | "masters" | "undergraduate";
  status: "current" | "former";
  program?: LocalizedText;
  topic?: LocalizedText;
  period?: string;
  currentPosition?: LocalizedText;
  url?: string;
  photo?: string;
}

export interface Students {
  opportunities?: LocalizedText;
  students: Student[];
}

export interface Project extends Entry {
  id: string;
  title: LocalizedText;
  description?: LocalizedText;
  funder?: LocalizedText;
  grantNumber?: string;
  pi?: string;
  members?: string[];
  start?: string;
  end?: string;
  status: "ongoing" | "completed";
  outcomes?: LocalizedText;
  relatedPublications?: string[];
  url?: string;
}

export type TalkCategory =
  "invited" | "conference" | "seminar" | "workshop" | "keynote" | "organization";

export interface Talk extends Entry {
  id: string;
  category: TalkCategory;
  /** Presentation title (optional when only participation is recorded). */
  title?: LocalizedText;
  event: LocalizedText;
  /** Leave empty for regular/recurring seminar talks. */
  date?: string;
  endDate?: string;
  venue?: LocalizedText;
  abstract?: LocalizedText;
  slides?: string;
  url?: string;
}

export type AwardCategory =
  "scholarship" | "award" | "honor" | "fellowship" | "recognition" | "certificate";

export interface Award extends Entry {
  id: string;
  title: LocalizedText;
  organization: LocalizedText;
  year?: number;
  category: AwardCategory;
  description?: LocalizedText;
}

export interface Visit extends Entry {
  id: string;
  host: LocalizedText;
  country: LocalizedText;
  city?: LocalizedText;
  department?: LocalizedText;
  start?: string;
  end?: string;
  type: "visit" | "internship" | "visiting-position" | "collaboration";
  purpose?: LocalizedText;
  activities?: LocalizedText;
  outcomes?: LocalizedText;
  photoEvents?: string[];
  relatedPublications?: string[];
  url?: string;
}

export interface NewsItem extends Entry {
  id: string;
  date: string;
  category:
    "publication" | "conference" | "award" | "visit" | "project" | "appointment" | "university";
  text: LocalizedText;
  url?: string;
  publication?: string;
  project?: string;
  photoEvent?: string;
}

export interface CvData {
  skills: LocalizedText[];
  languages: (Entry & { language: LocalizedText; level: LocalizedText })[];
  teachingSummary?: LocalizedText;
}

export type PhotoCategory =
  | "conference"
  | "research-visit"
  | "collaboration"
  | "workshop-seminar"
  | "university"
  | "award"
  | "group-meeting"
  | "milestone"
  | "graduation"
  | "memorable";

export interface PhotoImage {
  src: string;
  alt: LocalizedText;
  caption?: LocalizedText;
  width?: number;
  height?: number;
}

export interface PhotoEvent extends Entry {
  id: string;
  /** URL slug; defaults to the file name. */
  slug: string;
  year: number;
  title: LocalizedText;
  date: string;
  endDate?: string;
  location?: LocalizedText;
  institution?: LocalizedText;
  category: PhotoCategory;
  description: LocalizedText;
  details?: LocalizedText;
  cover: string;
  images: PhotoImage[];
  links?: LinkItem[];
}

export interface NavItem {
  key: string;
  href: string;
}
export interface NavGroup {
  key: string;
  children: NavItem[];
}
export type NavEntry = NavItem | NavGroup;

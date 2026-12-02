/**
 * Central data access. Every page reads content through these helpers so that
 * draft filtering, sorting and typing happen in one place.
 */
import fs from "node:fs";
import path from "node:path";
import biographyJson from "@/data/biography.json";
import researchJson from "@/data/research.json";
import publicationsJson from "@/data/publications.json";
import teachingJson from "@/data/teaching.json";
import studentsJson from "@/data/students.json";
import projectsJson from "@/data/projects.json";
import talksJson from "@/data/talks.json";
import awardsJson from "@/data/awards.json";
import visitsJson from "@/data/visits.json";
import newsJson from "@/data/news.json";
import cvJson from "@/data/cv.json";
import type {
  Award,
  Biography,
  CvData,
  NewsItem,
  PhotoEvent,
  Project,
  Publication,
  Research,
  Students,
  Talk,
  Teaching,
  Visit,
} from "@/types/content";
import { clean, visible } from "@/lib/site";

const filterBio = (b: Biography): Biography => ({
  ...b,
  education: visible(b.education),
  appointments: visible(b.appointments),
  researchExperience: visible(b.researchExperience),
  collaborations: visible(b.collaborations),
  visitingPositions: visible(b.visitingPositions),
  memberships: visible(b.memberships),
  service: visible(b.service),
});

export const getBiography = () => filterBio(clean<Biography>(biographyJson));

export function getResearch(): Research {
  const r = clean<Research>(researchJson);
  return {
    ...r,
    directions: visible(r.directions),
    completed: visible(r.completed),
    openProblems: visible(r.openProblems),
    studentTopics: visible(r.studentTopics),
  };
}

export function getPublications(): Publication[] {
  return visible(clean<Publication[]>(publicationsJson)).sort(
    (a, b) => b.year - a.year || a.title.localeCompare(b.title),
  );
}

export function getTeaching(): Teaching {
  const t = clean<Teaching>(teachingJson);
  return {
    courses: visible(t.courses),
    lectureNotes: visible(t.lectureNotes),
    textbooks: visible(t.textbooks),
    resources: visible(t.resources),
  };
}

export function getStudents(): Students {
  const s = clean<Students>(studentsJson);
  return { ...s, students: visible(s.students) };
}

export const getProjects = () =>
  visible(clean<Project[]>(projectsJson)).sort((a, b) =>
    (b.start ?? "").localeCompare(a.start ?? ""),
  );
export const getTalks = () =>
  visible(clean<Talk[]>(talksJson)).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
export const getAwards = () =>
  visible(clean<Award[]>(awardsJson)).sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
export const getVisits = () =>
  visible(clean<Visit[]>(visitsJson)).sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""));
export const getNews = () =>
  visible(clean<NewsItem[]>(newsJson)).sort((a, b) => b.date.localeCompare(a.date));

export function getCv(): CvData {
  const c = clean<CvData>(cvJson);
  return { ...c, languages: visible(c.languages) };
}

const PHOTO_DIR = path.join(process.cwd(), "src/content/photos");

/** Reads every JSON file in src/content/photos. Newest events first. */
export function getPhotoEvents(): PhotoEvent[] {
  if (!fs.existsSync(PHOTO_DIR)) return [];
  const events = fs
    .readdirSync(PHOTO_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((file) => {
      const raw = clean<PhotoEvent>(
        JSON.parse(fs.readFileSync(path.join(PHOTO_DIR, file), "utf8")),
      );
      const slug = raw.slug || file.replace(/\.json$/, "");
      const year = raw.year || Number(raw.date.slice(0, 4));
      return { ...raw, slug, id: raw.id || slug, year, images: raw.images ?? [] };
    });
  return visible(events).sort((a, b) => b.date.localeCompare(a.date));
}

export function getPhotoEvent(slug: string): PhotoEvent | undefined {
  return getPhotoEvents().find((e) => e.slug === slug);
}

export function publicationsById(ids: string[] | undefined): Publication[] {
  if (!ids?.length) return [];
  const all = getPublications();
  return ids.map((id) => all.find((p) => p.id === id)).filter((p): p is Publication => !!p);
}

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
import { visible } from "@/lib/site";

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

export const getBiography = () => filterBio(biographyJson as Biography);

export function getResearch(): Research {
  const r = researchJson as Research;
  return {
    ...r,
    directions: visible(r.directions),
    completed: visible(r.completed),
    openProblems: visible(r.openProblems),
    studentTopics: visible(r.studentTopics),
  };
}

export function getPublications(): Publication[] {
  return visible(publicationsJson as Publication[]).sort(
    (a, b) => b.year - a.year || a.title.localeCompare(b.title),
  );
}

export function getTeaching(): Teaching {
  const t = teachingJson as Teaching;
  return {
    courses: visible(t.courses),
    lectureNotes: visible(t.lectureNotes),
    textbooks: visible(t.textbooks),
    resources: visible(t.resources),
  };
}

export function getStudents(): Students {
  const s = studentsJson as Students;
  return { ...s, students: visible(s.students) };
}

export const getProjects = () =>
  visible(projectsJson as Project[]).sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""));
export const getTalks = () =>
  visible(talksJson as Talk[]).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
export const getAwards = () =>
  visible(awardsJson as Award[]).sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
export const getVisits = () =>
  visible(visitsJson as Visit[]).sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""));
export const getNews = () =>
  visible(newsJson as NewsItem[]).sort((a, b) => b.date.localeCompare(a.date));

export function getCv(): CvData {
  const c = cvJson as CvData;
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
      const raw = JSON.parse(fs.readFileSync(path.join(PHOTO_DIR, file), "utf8")) as PhotoEvent;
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

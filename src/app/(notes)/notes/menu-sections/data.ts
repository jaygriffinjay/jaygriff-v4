import type { ProjectStage } from "@/lib/goatboat";

/** A page to link to, with its picture where it has one */
export type Card = {
  path: string;
  title: string;
  description: string | null;
  date: string | null;
  picture: string | null;
  /** Sampled from the picture: a dark gradient for the card and a light accent for its name */
  colors?: { top: string; bottom: string; accent: string } | null;
};

export type ProjectCard = {
  path: string;
  title: string;
  tagline: string | null;
  stage: ProjectStage | null;
  picture: string | null;
  colors: Card["colors"];
};

/** What the menu's sections show, made on the server (page.tsx) */
export type MenuData = {
  games: Card[];
  gems: Card[];
  posts: Card[];
  projects: ProjectCard[];
  noteProjects: { title: string; path: string; count: number }[];
  notes: Card[];
};

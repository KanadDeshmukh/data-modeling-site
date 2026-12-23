// The whole course in the order Bean suggests. The home page and every "next lesson" link follow this list.
import { LESSONS, WORDS as FIRST_WORDS } from "./lessons";
import { LEVEL_2, LEVEL_3, LEVEL_4, SCENARIOS, type Scenario } from "./scenarios/lessons";
import { SQL_LESSONS, SQL_LEVELS } from "./sql/lessons";

export type CourseLesson = { id: string; label: string; title: string; about: string };
export type Stage = {
  id: string;
  kind: "design" | "sql";
  title: string;
  about: string;
  /** Why this is a good moment to learn it. */
  why: string;
  lessons: CourseLesson[];
};

const design = (l: { id: number; title: string; problem: string }): CourseLesson => ({
  id: `lesson-${l.id}`,
  label: `Lesson ${l.id}`,
  title: l.title,
  about: l.problem,
});

const designStage = (id: string, title: string, about: string, why: string, lessons: (Scenario | (typeof LESSONS)[number])[]): Stage => ({
  id,
  kind: "design",
  title,
  about,
  why,
  lessons: lessons.map(design),
});

// Lessons are numbered by their place in the course, so new ones can be added anywhere without changing saved progress.
const SQL_NUMBERS = new Map(SQL_LESSONS.filter((l) => !l.id.startsWith("sql-p")).map((l, i) => [l.id, i + 1]));
const sqlLabel = (id: string) => (id.startsWith("sql-p") ? `SQL practice ${id.slice(5)}` : `SQL lesson ${SQL_NUMBERS.get(id)}`);

const sqlStage = (index: number, why: string): Stage => {
  const { id, title, about, lessons } = SQL_LEVELS[index];
  return {
    id,
    kind: "sql",
    title,
    about,
    why,
    lessons: lessons.map((l) => ({ id: l.id, label: sqlLabel(l.id), title: l.title, about: l.about })),
  };
};

export const COURSE: Stage[] = [
  designStage("design-1", "Design 1: Your first tables", "Turn one messy sheet into tables that link together.", "No experience needed.", LESSONS),
  sqlStage(0, "You know what tables are, so now you can ask them questions."),
  sqlStage(1, "You can find rows, and next you'll count and add them up."),
  sqlStage(2, "You split tables apart in Design 1. Joins put them back together."),
  designStage("design-2", "Design 2: Rules and real life", "The famous design rules, speed, and changing a live database.", "You've used tables that were designed well. Now learn the rules behind them.", LEVEL_2),
  sqlStage(3, "Time for questions that need more than one step."),
  sqlStage(4, "These are the tools people use at work every day."),
  sqlStage(5, "You can build a database. Now learn to keep it safe while it changes."),
  designStage("design-3", "Design 3: Models for reports", "Warehouses, star schemas, and keeping history.", "Reports need a different shape, and now you know enough SQL to see why.", LEVEL_3),
  sqlStage(6, "You know every tool. Now use them on the questions companies really ask."),
  designStage("design-4", "Design 4: Think like a professional", "Vague requests, trade-offs, privacy, reviews and a final project.", "You know the tools. This part is about judgment.", LEVEL_4),
];

export const ALL_LESSONS = COURSE.flatMap((s) => s.lessons);

export const findLesson = (id: string) => ALL_LESSONS.find((l) => l.id === id)!;
export const stageOf = (id: string) => COURSE.find((s) => s.lessons.some((l) => l.id === id))!;
export const nextLesson = (id: string): CourseLesson | undefined => ALL_LESSONS[ALL_LESSONS.findIndex((l) => l.id === id) + 1];

export const WORDS = [
  ...FIRST_WORDS.map((w) => ({ word: w.word, meaning: w.meaning, lesson: `lesson-${w.lesson}` })),
  ...SCENARIOS.map((s) => ({ ...s.word, lesson: `lesson-${s.id}` })),
  ...SQL_LESSONS.flatMap((l) => (l.word ? [{ ...l.word, lesson: l.id }] : [])),
].sort((a, b) => a.word.localeCompare(b.word));

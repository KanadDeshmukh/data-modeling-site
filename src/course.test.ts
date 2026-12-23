import { expect, it } from "vitest";
import { ALL_LESSONS, nextLesson, WORDS } from "./course";

it("has every lesson once", () => {
  expect(ALL_LESSONS).toHaveLength(57);
  expect(new Set(ALL_LESSONS.map((l) => l.id)).size).toBe(57);
});

it("suggests SQL after the first design level, and nothing after the last lesson", () => {
  expect(nextLesson("lesson-7")?.id).toBe("sql-1");
  expect(nextLesson("lesson-26")).toBeUndefined();
});

it("explains each word once", () => {
  expect(new Set(WORDS.map((w) => w.word)).size).toBe(WORDS.length);
});

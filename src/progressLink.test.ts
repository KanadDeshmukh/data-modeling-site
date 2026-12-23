import { expect, it } from "vitest";
import { ALL_LESSONS } from "./course";
import { pack, unpack } from "./progressLink";

it("survives the trip through a link", () => {
  const finished = ["lesson-1", "lesson-2", "lesson-3", "lesson-9", "sql-1", "sql-4", "sql-p1"];
  const code = pack(finished, "sql-5");
  expect(code).toBe("d1-3.d9.p1.s1.s4~sql-5");
  const back = unpack(code);
  expect(back.finished.sort()).toEqual(finished.sort());
  expect(back.last).toBe("sql-5");
});

it("holds the whole course and stays short", () => {
  const all = ALL_LESSONS.map((l) => l.id);
  expect(unpack(pack(all, null)).finished.sort()).toEqual(all.sort());
  expect(pack(all, null).length).toBeLessThan(30);
});

it("ignores nonsense", () => {
  expect(unpack("d0-999.x3.<b>~toString").finished).toHaveLength(26);
  expect(unpack("%%%~nope")).toEqual({ finished: [], last: null });
});

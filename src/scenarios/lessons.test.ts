import { describe, expect, it } from "vitest";
import { SCENARIOS, type Grid } from "./lessons";

describe.each(SCENARIOS)("$id $title", (s) => {
  it("has decisions with exactly one option that passes every test", () => {
    for (const d of s.decisions) {
      for (const o of d.options) expect(o.results, o.text).toHaveLength(d.tests.length);
      expect(d.options.filter((o) => o.results.every(([ok]) => ok)), d.title).toHaveLength(1);
    }
  });
  it("has a quiz with one right answer", () => {
    if (s.quiz) expect(s.quiz.options.filter((o) => o.right)).toHaveLength(1);
  });
  it("has complete tables", () => {
    const grids: Grid[] = s.decisions.flatMap((d) => [...d.tables, ...d.options.flatMap((o) => o.tables ?? [])]);
    for (const g of grids) for (const row of g.rows) expect(row, g.title).toHaveLength(g.columns.length);
  });
});

it("numbers the lessons 8 to 26", () => {
  expect(SCENARIOS.map((s) => s.id)).toEqual(Array.from({ length: 19 }, (_, i) => i + 8));
});

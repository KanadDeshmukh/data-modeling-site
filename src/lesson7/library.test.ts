import { describe, expect, it } from "vitest";
import { GOOD_ANSWER, checkLibrary, type DesignTable } from "./library";

const failing = (design: DesignTable[]) => checkLibrary(design).filter((c) => !c.ok).map((c) => c.id);
const edit = (id: string, change: Partial<DesignTable>) =>
  GOOD_ANSWER.map((t) => (t.id === id ? { ...t, ...change } : t));

describe("library design checks", () => {
  it("accepts the good answer, whatever the tables are called or ordered", () => {
    expect(failing(GOOD_ANSWER)).toEqual([]);
    expect(failing([...GOOD_ANSWER].reverse().map((t) => ({ ...t, name: `my ${t.id}` })))).toEqual([]);
  });

  it("handles an empty canvas and one giant table", () => {
    expect(failing([])).toHaveLength(5);
    const all = GOOD_ANSWER.flatMap((t) => t.facts);
    expect(failing([{ id: "t1", name: "everything", facts: all, to: [] }])).toHaveLength(5);
  });

  it("spots a book that can have only one author", () => {
    const design = edit("t3", { to: ["t1"] }).filter((t) => t.id !== "t2");
    expect(failing(design)).toEqual(["authors", "extra"]);
  });

  it("spots links that point the wrong way", () => {
    expect(failing(edit("t6", { to: [] }).map((t) => (t.id === "t3" ? { ...t, to: ["t6"] } : t)))).toEqual(["copies", "extra"]);
    expect(failing(edit("t5", { to: ["t6"] }).map((t) => (t.id === "t4" ? { ...t, to: ["t5"] } : t)))).toEqual(["loans", "extra"]);
  });

  it("spots loan dates kept on the copy, which would lose history", () => {
    const design = edit("t6", { facts: ["barcode", "borrowed", "returned"], to: ["t3", "t4"] }).filter((t) => t.id !== "t5");
    expect(failing(design)).toEqual(["copies", "loans", "extra"]);
  });

  it("spots a link or table with no job", () => {
    expect(failing(edit("t5", { to: ["t4", "t6", "t3"] }))).toEqual(["extra"]);
    expect(failing([...GOOD_ANSWER, { id: "t7", name: "spare", facts: [], to: [] }])).toEqual(["extra"]);
  });
});

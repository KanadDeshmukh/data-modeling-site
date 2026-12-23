import initSqlJs from "sql.js";
import { describe, expect, it } from "vitest";
import { run } from "./engine";
import { SQL_LESSONS } from "./lessons";
import { TABLES } from "./shop.sql";

const SQL = await initSqlJs();

describe.each(SQL_LESSONS)("$id $title", (lesson) => {
  it("has an example that runs", () => {
    const result = run(SQL, lesson.example);
    expect(result.error).toBeUndefined();
    expect(result.table!.rows.length).toBeGreaterThan(0);
  });

  it.each(lesson.tasks)("task: $ask", (task) => {
    const right = run(SQL, task.answer, task);
    expect(right.say || right.error || "").toBe("");
    expect(right.ok).toBe(true);
    expect(right.table!.rows.length).toBeGreaterThan(0);
    // The code we start from, and the lesson's example, must not already be the answer.
    expect(run(SQL, task.start ?? "", task).ok).not.toBe(true);
    expect(run(SQL, lesson.example, task).ok).not.toBe(true);
  });
});

describe("feedback", () => {
  const task = SQL_LESSONS[3].tasks[0];
  it("notices the wrong order", () => {
    expect(run(SQL, "SELECT name, joined FROM customers ORDER BY joined", task).say).toContain("different order");
  });
  it("notices the wrong size", () => {
    expect(run(SQL, "SELECT name FROM customers", task).say).toContain("1 column");
    expect(run(SQL, "SELECT name, joined FROM customers LIMIT 1", task).say).toContain("1 row,");
  });
  it("explains mistakes", () => {
    expect(run(SQL, "SELEC name FROM customers").error).toContain("missing comma");
    expect(run(SQL, "SELECT nme FROM customers").error).toContain("Check the spelling");
  });
  it("lists the real columns beside the editor", () => {
    for (const [table, columns] of Object.entries(TABLES)) {
      expect(run(SQL, `SELECT * FROM ${table}`).table!.columns).toEqual(columns);
    }
  });
});

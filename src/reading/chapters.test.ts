import initSqlJs from "sql.js";
import { expect, it } from "vitest";
import { COURSE } from "../course";
import { run } from "../sql/engine";
import { CHAPTERS } from "./chapters";

const SQL = await initSqlJs();
const blocks = CHAPTERS.flatMap((c) => c.sections.flatMap((s) => s.blocks));

it("has one chapter for each part of the path, in the same order", () => {
  expect(CHAPTERS.map((c) => c.stage)).toEqual(COURSE.map((s) => s.id));
});

it("shows the results its SQL really gives", () => {
  for (const b of blocks) {
    if (typeof b === "string" || !("sql" in b)) continue;
    const { table, error } = run(SQL, b.sql);
    expect(error, b.sql).toBeUndefined();
    if (b.result) expect({ columns: table!.columns, rows: table!.rows }, b.sql).toEqual({ columns: b.result.columns, rows: b.result.rows });
  }
});

it("shows building SQL that runs", () => {
  for (const b of blocks) {
    if (typeof b === "string" || !("build" in b)) continue;
    const db = new SQL.Database();
    db.exec("CREATE TABLE accounts (id, balance); CREATE TABLE order_items (order_id, quantity, price_paid)");
    expect(() => db.exec(b.build), b.build).not.toThrow();
    db.close();
  }
});

it("has complete tables", () => {
  for (const b of blocks) {
    if (typeof b === "string" || !("table" in b)) continue;
    for (const row of b.table.rows) expect(row).toHaveLength(b.table.columns.length);
  }
});

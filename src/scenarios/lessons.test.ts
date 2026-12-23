import initSqlJs from "sql.js";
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

// Tables that a lesson's SQL expects to be there already.
const BEFORE: Record<number, string> = {
  13: "CREATE TABLE orders (id, customer_id)",
  14: "CREATE TABLE customers (id, name)",
  16: "CREATE TABLE sales (drink, amount)",
  17: "CREATE TABLE sales (date_id, drink_id, amount); CREATE TABLE drinks (id, kind); CREATE TABLE dates (id, month)",
  18: "CREATE TABLE sales (customer_row_id, amount); CREATE TABLE customers (row_id, city)",
  19: "CREATE TABLE sales (quantity, amount)",
  20: "CREATE TABLE customers (id, name); CREATE TABLE shop_sales (customer_id, amount); CREATE TABLE delivery_sales (customer_id, amount)",
  22: "CREATE TABLE ratings (drink_id, stars); CREATE TABLE drinks (id, ratings, total_stars)",
};

it("shows SQL that really runs", async () => {
  const SQL = await initSqlJs();
  for (const s of SCENARIOS) {
    if (!s.sql) continue;
    const db = new SQL.Database();
    db.exec(BEFORE[s.id] ?? "");
    expect(() => db.exec(s.sql!), s.title).not.toThrow();
    db.close();
  }
});

it("numbers the lessons 8 to 26", () => {
  expect(SCENARIOS.map((s) => s.id)).toEqual(Array.from({ length: 19 }, (_, i) => i + 8));
});

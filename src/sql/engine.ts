// Runs SQL against a fresh copy of the shop and compares answers. Used by the page and by the tests.
import type { Database, SqlJsStatic } from "sql.js";
import { SHOP } from "./shop.sql";

export type Value = string | number | null;
export type Table = { columns: string[]; rows: Value[][] };

export type Task = {
  ask: string;
  answer: string;
  hint: string;
  /** Code to start from. Empty if missing. */
  start?: string;
  /** The order of the rows matters. */
  ordered?: boolean;
  /** For answers that change data: a query that shows whether the change is right. */
  verify?: string;
  /** Statements the learner's design must refuse. */
  mustFail?: string[];
  /** A word the answer shouldn't use, when the point is to do it another way. */
  avoid?: string;
};

export type Verdict = { table: Table | null; error?: string; ok?: boolean; say?: string };

function open(SQL: SqlJsStatic): Database {
  const db = new SQL.Database();
  db.exec(SHOP);
  db.exec("PRAGMA foreign_keys = ON");
  return db;
}

/** Run one or more statements and return the last result table, if there is one. */
function query(db: Database, sql: string): Table | null {
  const last = db.exec(sql).at(-1);
  return last ? { columns: last.columns, rows: last.values as Value[][] } : null;
}

/** Add a plain-language tip to the database's own error message. */
export function explain(error: string): string {
  const tips: [RegExp, string][] = [
    [/no such column: "?([^"\s]+)/, "Check the spelling. If it's a piece of text, put it in single quotes, like 'Latte'."],
    [/no such table/, "Check the table's name in the list of tables."],
    [/ambiguous column/, "Two tables have a column with that name. Say which one you mean, like customers.id."],
    [/syntax error/, "Look at that word and the one just before it. Is there a missing comma, or a word in the wrong place?"],
    [/incomplete input/, "Something isn't finished. Look for a missing bracket or quote."],
    [/misuse of aggregate/, "WHERE looks at single rows, so it can't use SUM or COUNT. Try HAVING."],
    [/FOREIGN KEY constraint/, "That would leave a row pointing to nothing."],
    [/UNIQUE constraint/, "That value has to be different on every row."],
    [/unrecognized token/, "There's a stray character, or a quote that was never closed."],
  ];
  const tip = tips.find(([pattern]) => pattern.test(error));
  return tip ? `${error}. ${tip[1]}` : error;
}

const tidy = (v: Value) => (typeof v === "number" ? Math.round(v * 1e6) / 1e6 : v);

function compare(got: Table | null, want: Table | null, ordered = false): { ok: boolean; say: string } {
  if (!want) return { ok: true, say: "" };
  if (!got) return { ok: false, say: "That ran, but it didn't return any rows." };
  if (got.columns.length !== want.columns.length) {
    return {
      ok: false,
      say: `Your answer has ${count(got.columns.length, "column")}, and I'm looking for ${want.columns.length}: ${want.columns.join(", ")}.`,
    };
  }
  if (got.rows.length !== want.rows.length) {
    return { ok: false, say: `You got ${count(got.rows.length, "row")}, and I'm looking for ${want.rows.length}.` };
  }
  const lines = (t: Table) => t.rows.map((r) => JSON.stringify(r.map(tidy)));
  const [a, b] = [lines(got), lines(want)];
  if (a.join("\n") === b.join("\n")) return { ok: true, say: "" };
  if ([...a].sort().join("\n") === [...b].sort().join("\n")) {
    return ordered ? { ok: false, say: "Those are the right rows, but in a different order." } : { ok: true, say: "" };
  }
  return { ok: false, say: "The size is right, but some values are different. Are the columns in the order I asked for?" };
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function run(SQL: SqlJsStatic, code: string, task?: Task): Verdict {
  const mine = open(SQL);
  try {
    let table: Table | null;
    try {
      table = query(mine, code);
    } catch (e) {
      return { table: null, error: explain(message(e)) };
    }
    if (!task) return { table };
    if (task.avoid && code.toLowerCase().includes(task.avoid)) {
      return { table, ok: false, say: `The rows are fine, but it still uses ${task.avoid}. Can you do it without?` };
    }

    // Run the model answer on its own fresh copy, then compare.
    const model = open(SQL);
    try {
      const answer = query(model, task.answer);
      let got = table;
      let want = answer;
      if (task.verify) {
        want = query(model, task.verify);
        try {
          got = query(mine, task.verify);
        } catch (e) {
          return { table, ok: false, say: `I tried to check it and got: ${message(e)}` };
        }
        table = got;
      }
      const result = compare(got, want, task.ordered);
      if (!result.ok) return { table, ...result };
    } finally {
      model.close();
    }

    for (const bad of task.mustFail ?? []) {
      let refused = false;
      try {
        mine.exec(bad);
      } catch {
        refused = true;
      }
      if (!refused) return { table, ok: false, say: `Your table still accepts this, and it shouldn't: ${bad}` };
    }
    return { table, ok: true, say: "" };
  } finally {
    mine.close();
  }
}

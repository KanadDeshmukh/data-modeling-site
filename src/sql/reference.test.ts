import initSqlJs from "sql.js";
import { expect, it } from "vitest";
import { run } from "./engine";
import { SQL_LESSONS } from "./lessons";
import { REFERENCE } from "./reference";

const SQL = await initSqlJs();

it.each(REFERENCE.flatMap((g) => g.entries))("$want", ({ code, lesson }) => {
  expect(run(SQL, code).error).toBeUndefined();
  expect(SQL_LESSONS.some((l) => l.id === lesson)).toBe(true);
});

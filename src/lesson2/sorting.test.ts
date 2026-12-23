import { expect, it } from "vitest";
import { HOME, QUEUE, problem } from "./sorting";

it("explains every wrong table and accepts only the right one", () => {
  for (const column of QUEUE) {
    for (const table of ["customers", "drinks", "orders"] as const) {
      expect(problem(column, table) === "", `${column} in ${table}`).toBe(table === HOME[column]);
    }
  }
});

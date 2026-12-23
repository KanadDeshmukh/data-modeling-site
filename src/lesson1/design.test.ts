import { describe, expect, it } from "vitest";
import { COLUMNS, ORDERS, PRIYA, type Column } from "./data";
import { checkDesign, rowsToEdit, splitSheet } from "./design";

const results = (moved: Column[]) =>
  checkDesign(ORDERS, splitSheet(ORDERS, moved)).map((c) => c.ok);

describe("lesson 1 design checks", () => {
  it("fails everything while the sheet is untouched", () => {
    expect(results([])).toEqual([false, false, false]);
    expect(rowsToEdit(ORDERS, splitSheet(ORDERS, []), "phone", PRIYA)).toBe(3);
  });

  it("passes only when name and phone move, in either order", () => {
    // Every possible choice of columns, 16 in all.
    for (let bits = 0; bits < 16; bits++) {
      const moved = COLUMNS.filter((_, i) => bits & (1 << i));
      const passes = results(moved).every(Boolean);
      expect(passes, moved.join("+") || "nothing").toBe(moved.join() === "customer,phone");
    }
    expect(results(["phone", "customer"])).toEqual([true, true, true]);
  });

  it("explains the problem when a drink detail moves too", () => {
    const person = checkDesign(ORDERS, splitSheet(ORDERS, ["customer", "phone", "price"]))[2];
    expect(person.detail).toBe("Priya is in there 2 times, because price changes from order to order.");
  });

  it("never loses data: every split can be joined back into the sheet", () => {
    for (let bits = 1; bits < 16; bits++) {
      const moved = COLUMNS.filter((_, i) => bits & (1 << i));
      const split = splitSheet(ORDERS, moved);
      for (const order of ORDERS) {
        const row = split.newTable.find((r) => r.id === split.link.get(order.no))!;
        expect(row.values).toEqual(moved.map((c) => order[c]));
      }
    }
  });
});

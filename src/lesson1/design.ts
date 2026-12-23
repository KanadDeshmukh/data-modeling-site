// The rules of lesson 1, with no screen code, so they are easy to read and test.
import { COLUMNS, PRIYA, type Column, type Order } from "./data";

export type SplitRow = { id: number; values: string[] };

export type Split = {
  /** Columns in the new table, in sheet order. */
  moved: Column[];
  /** Columns still in the orders table. */
  kept: Column[];
  /** One row for each different combination of the moved values. */
  newTable: SplitRow[];
  /** For each order, the id of its row in the new table. */
  link: Map<number, number>;
};

/** Move some columns of the sheet into a table of their own. */
export function splitSheet(orders: Order[], movedColumns: Column[]): Split {
  const moved = COLUMNS.filter((c) => movedColumns.includes(c));
  const kept = COLUMNS.filter((c) => !movedColumns.includes(c));
  const newTable: SplitRow[] = [];
  const link = new Map<number, number>();
  if (moved.length === 0) return { moved, kept, newTable, link };

  const idByValues = new Map<string, number>();
  for (const order of orders) {
    const values = moved.map((c) => order[c]);
    const key = JSON.stringify(values);
    let id = idByValues.get(key);
    if (id === undefined) {
      id = newTable.length + 1;
      idByValues.set(key, id);
      newTable.push({ id, values });
    }
    link.set(order.no, id);
  }
  return { moved, kept, newTable, link };
}

/** How many rows must change when one fact about a person changes? */
export function rowsToEdit(orders: Order[], split: Split, column: Column, person: string): number {
  const theirs = orders.filter((o) => o.customer === person);
  if (!split.moved.includes(column)) return theirs.length;
  return new Set(theirs.map((o) => split.link.get(o.no))).size;
}

export type Check = { id: string; ok: boolean; title: string; detail: string };

const rows = (n: number) => (n === 1 ? "1 row" : `${n} rows`);

/** Try real changes against the learner's design and report what happens. */
export function checkDesign(orders: Order[], split: Split): Check[] {
  const phoneEdits = rowsToEdit(orders, split, "phone", PRIYA);
  const nameEdits = rowsToEdit(orders, split, "customer", PRIYA);
  const people = new Set(orders.map((o) => o.customer)).size;
  const hasNames = split.moved.includes("customer");
  const onePerPerson = hasNames && split.newTable.length === people;
  const extras = split.moved.filter((c) => c === "drink" || c === "price");

  let perPerson: string;
  if (split.moved.length === 0) perPerson = "There is no customers table yet.";
  else if (!hasNames) perPerson = "The new table doesn't say who anyone is.";
  else if (onePerPerson) perPerson = `${people} people, ${people} rows.`;
  else {
    const verb = extras.length === 1 ? "changes" : "change";
    const count = rowsToEdit(orders, split, "customer", PRIYA);
    perPerson = `Priya is in there ${count} times, because ${extras.join(" and ")} ${verb} from order to order.`;
  }

  return [
    {
      id: "phone",
      ok: phoneEdits === 1,
      title: "Priya changes her phone number",
      detail: `You edit ${rows(phoneEdits)}.`,
    },
    {
      id: "name",
      ok: nameEdits === 1,
      title: "You fix a typo in Priya's name",
      detail: `You edit ${rows(nameEdits)}.`,
    },
    {
      id: "person",
      ok: onePerPerson,
      title: "Each customer is listed once",
      detail: perPerson,
    },
  ];
}

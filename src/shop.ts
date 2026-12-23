// The coffee shop's tables, shared by lessons 3 to 6. Every name and number is made up.
import type { TableView } from "./components/TableCard";

export const CUSTOMERS = [
  { id: 1, name: "Sam", phone: "555-0118" },
  { id: 2, name: "Priya", phone: "555-0177" },
  { id: 3, name: "Mei", phone: "555-0163" },
  { id: 4, name: "Leo", phone: "555-0127" },
];

export const DRINKS = [
  { id: 1, name: "Espresso", cents: 300 },
  { id: 2, name: "Latte", cents: 400 },
  { id: 3, name: "Green tea", cents: 250 },
];

export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/** Build a simple table from column names and rows of text. The first cell of each row must be unique. */
export function simpleTable(
  title: string,
  columns: string[],
  rows: (string | number)[][],
  isMarked: (row: (string | number)[], column: number) => boolean = () => false,
): TableView {
  return {
    title,
    heads: columns.map((name) => ({ name })),
    rows: rows.map((row, i) => ({
      key: i,
      cells: row.map((value, c) => ({ text: String(value), marked: isMarked(row, c) })),
    })),
  };
}

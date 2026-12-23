// Lesson 2: which table does each column belong in, and what goes wrong otherwise?

export type Table = "customers" | "drinks" | "orders";
export type Column = "customer" | "drink" | "phone" | "menu price" | "time" | "has milk";

/** The order in which Bean asks about the columns. */
export const QUEUE: Column[] = ["customer", "drink", "phone", "menu price", "time", "has milk"];

export const HOME: Record<Column, Table> = {
  customer: "customers",
  phone: "customers",
  drink: "drinks",
  "menu price": "drinks",
  "has milk": "drinks",
  time: "orders",
};

export type Row = { order: number } & Record<Column, string>;

export const SHEET: Row[] = [
  { order: 102, customer: "Priya", phone: "555-0177", drink: "Latte", "menu price": "$4.00", "has milk": "yes", time: "8:05" },
  { order: 103, customer: "Mei", phone: "555-0163", drink: "Green tea", "menu price": "$2.50", "has milk": "no", time: "8:12" },
  { order: 104, customer: "Priya", phone: "555-0177", drink: "Mocha", "menu price": "$4.50", "has milk": "yes", time: "12:30" },
  { order: 105, customer: "Leo", phone: "555-0127", drink: "Latte", "menu price": "$4.00", "has milk": "yes", time: "12:41" },
];

/** The problem you would get by putting a column in the wrong table. */
export function problem(column: Column, table: Table): string {
  const home = HOME[column];
  if (table === home) return "";
  if (table === "orders") {
    return home === "customers"
      ? `Then Priya's ${column === "customer" ? "name" : column} is copied onto each of her orders. That's the trouble from lesson 1!`
      : `Then we'd copy the ${column} onto every order for that drink. That's the trouble from lesson 1!`;
  }
  if (table === "customers") {
    return column === "time"
      ? "Priya ordered twice, at 8:05 and 12:30. Her one row can't hold both."
      : `Priya bought a latte and a mocha. Which ${column} would go in her one row?`;
  }
  return column === "time"
    ? "Lattes were ordered at 8:05 and 12:41. The latte's one row can't hold both."
    : `Priya and Leo both bought a latte. Whose ${column === "customer" ? "name" : column} would go in the latte's one row?`;
}

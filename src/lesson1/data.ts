// The coffee shop's order sheet. Every name and number here is made up.

export type Column = "customer" | "phone" | "drink" | "price";

export type Order = { no: number } & Record<Column, string>;

export const COLUMNS: Column[] = ["customer", "phone", "drink", "price"];

// Priya's phone number changes twice during the lesson.
export const PRIYA = "Priya";
export const OLD_PHONE = "555-0142";
export const NEW_PHONE = "555-0199";
export const NEWEST_PHONE = "555-0177";

export const ORDERS: Order[] = [
  { no: 101, customer: "Sam", phone: "555-0118", drink: "Espresso", price: "$3.00" },
  { no: 102, customer: PRIYA, phone: OLD_PHONE, drink: "Latte", price: "$4.00" },
  { no: 103, customer: "Mei", phone: "555-0163", drink: "Green tea", price: "$2.50" },
  { no: 104, customer: PRIYA, phone: OLD_PHONE, drink: "Mocha", price: "$4.50" },
  { no: 105, customer: "Leo", phone: "555-0127", drink: "Latte", price: "$4.00" },
  { no: 106, customer: "Aisha", phone: "555-0185", drink: "Cappuccino", price: "$4.00" },
  { no: 107, customer: "Sam", phone: "555-0118", drink: "Mocha", price: "$4.50" },
  { no: 108, customer: "Mei", phone: "555-0163", drink: "Espresso", price: "$3.00" },
  { no: 109, customer: PRIYA, phone: OLD_PHONE, drink: "Latte", price: "$4.00" },
  { no: 110, customer: "Aisha", phone: "555-0185", drink: "Green tea", price: "$2.50" },
];

// "All of SQL on one page": what you want to do, how to write it, and the lesson that explains it.
// Every piece of code runs on the shop's database. A test checks that.

export type Entry = { want: string; code: string; lesson: string };
export type Group = { title: string; entries: Entry[] };

export const REFERENCE: Group[] = [
  {
    title: "Get rows",
    entries: [
      { want: "Pick columns", code: "SELECT name, price FROM drinks;", lesson: "sql-1" },
      { want: "Keep some rows", code: "SELECT * FROM drinks WHERE price > 3;", lesson: "sql-2" },
      { want: "Combine rules", code: "SELECT * FROM drinks\nWHERE (kind = 'tea' OR kind = 'cold') AND price < 4;", lesson: "sql-3" },
      { want: "Match a list, a range or part of a text", code: "SELECT * FROM drinks\nWHERE kind IN ('tea', 'cold')\n  AND price BETWEEN 3 AND 5\n  AND name LIKE '%latte%';", lesson: "sql-3" },
      { want: "Sort, and keep the top few", code: "SELECT * FROM drinks\nORDER BY price DESC, name\nLIMIT 3;", lesson: "sql-4" },
      { want: "Remove repeats", code: "SELECT DISTINCT city FROM customers;", lesson: "sql-5" },
      { want: "Find missing values", code: "SELECT * FROM customers WHERE phone IS NULL;", lesson: "sql-6" },
      { want: "Replace a missing value", code: "SELECT name, COALESCE(phone, 'none') FROM customers;", lesson: "sql-6" },
    ],
  },
  {
    title: "Work with values",
    entries: [
      { want: "Glue and clean text", code: "SELECT id, LOWER(TRIM(email)) AS clean,\n       'Row ' || id AS label\nFROM newsletter;", lesson: "sql-28" },
      { want: "Divide and round", code: "SELECT ROUND(10 / 3.0, 2);", lesson: "sql-29" },
      { want: "Choose a value by rules", code: "SELECT name,\n       CASE WHEN price < 3 THEN 'cheap' ELSE 'normal' END AS label\nFROM drinks;", lesson: "sql-10" },
      { want: "Get the month of a date", code: "SELECT id, strftime('%Y-%m', ordered_on) AS month FROM orders;", lesson: "sql-20" },
      { want: "Count the days between dates", code: "SELECT julianday('2026-05-01') - julianday('2026-04-03') AS days;", lesson: "sql-20" },
      { want: "Read a value from JSON", code: "SELECT details ->> '$.drink' AS drink FROM web_orders;", lesson: "sql-42" },
    ],
  },
  {
    title: "Add things up",
    entries: [
      { want: "Count, total and average", code: "SELECT COUNT(*), SUM(price), AVG(price), MIN(price), MAX(price)\nFROM drinks;", lesson: "sql-7" },
      { want: "One answer for each group", code: "SELECT city, COUNT(*) AS customers\nFROM customers\nGROUP BY city;", lesson: "sql-8" },
      { want: "Keep some groups", code: "SELECT kind, COUNT(*) AS drinks\nFROM drinks\nGROUP BY kind\nHAVING COUNT(*) > 2;", lesson: "sql-9" },
      { want: "Rows to columns (pivot)", code: "SELECT SUM(CASE WHEN kind = 'tea' THEN 1 ELSE 0 END) AS tea,\n       SUM(CASE WHEN kind = 'cold' THEN 1 ELSE 0 END) AS cold\nFROM drinks;", lesson: "sql-38" },
      { want: "Find duplicates", code: "SELECT LOWER(TRIM(email)) AS clean, COUNT(*) AS copies\nFROM newsletter\nGROUP BY clean\nHAVING COUNT(*) > 1;", lesson: "sql-39" },
    ],
  },
  {
    title: "Combine tables",
    entries: [
      { want: "Only rows that match (inner join)", code: "SELECT o.id, c.name\nFROM orders AS o\nJOIN customers AS c ON c.id = o.customer_id;", lesson: "sql-11" },
      { want: "Keep every row of the first table (left join)", code: "SELECT c.name, o.id\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id;", lesson: "sql-13" },
      { want: "Keep every row of both tables (full join)", code: "SELECT c.name, o.id\nFROM customers AS c\nFULL JOIN orders AS o ON o.customer_id = c.id;", lesson: "sql-13" },
      { want: "Every pair (cross join)", code: "SELECT s.name, d.name\nFROM staff AS s\nCROSS JOIN drinks AS d;", lesson: "sql-11" },
      { want: "Rows with no match", code: "SELECT c.name\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id\nWHERE o.id IS NULL;", lesson: "sql-14" },
      { want: "A table with itself (self join)", code: "SELECT p.name, b.name AS manager\nFROM staff AS p\nLEFT JOIN staff AS b ON b.id = p.manager_id;", lesson: "sql-15" },
      { want: "Stack two answers (union)", code: "SELECT name FROM customers\nUNION\nSELECT name FROM staff;", lesson: "sql-19" },
      { want: "In one list but not the other (except)", code: "SELECT id FROM drinks\nEXCEPT\nSELECT drink_id FROM order_items;", lesson: "sql-30" },
      { want: "In both lists (intersect)", code: "SELECT customer_id FROM orders WHERE staff_id = 2\nINTERSECT\nSELECT customer_id FROM orders WHERE staff_id = 3;", lesson: "sql-30" },
    ],
  },
  {
    title: "Work in steps",
    entries: [
      { want: "Compare with another query (subquery)", code: "SELECT name FROM drinks\nWHERE price > (SELECT AVG(price) FROM drinks);", lesson: "sql-17" },
      { want: "Name a step (with, or CTE)", code: "WITH totals AS (\n  SELECT order_id, SUM(quantity * price_paid) AS total\n  FROM order_items\n  GROUP BY order_id\n)\nSELECT * FROM totals WHERE total > 10;", lesson: "sql-18" },
      { want: "Ask if a match exists", code: "SELECT name FROM customers AS c\nWHERE EXISTS (SELECT 1 FROM orders AS o WHERE o.customer_id = c.id);", lesson: "sql-19" },
      { want: "Follow a chain (recursive)", code: "WITH RECURSIVE team AS (\n  SELECT id, name FROM staff WHERE manager_id IS NULL\n  UNION ALL\n  SELECT s.id, s.name FROM staff AS s JOIN team ON s.manager_id = team.id\n)\nSELECT * FROM team;", lesson: "sql-23" },
    ],
  },
  {
    title: "Look at neighboring rows",
    entries: [
      { want: "Rank within a group", code: "SELECT kind, name,\n       RANK() OVER (PARTITION BY kind ORDER BY price DESC) AS place\nFROM drinks;", lesson: "sql-21" },
      { want: "Add up so far (running total)", code: "SELECT id, price, SUM(price) OVER (ORDER BY id) AS so_far\nFROM drinks;", lesson: "sql-22" },
      { want: "Compare with the row before", code: "SELECT id, price, LAG(price) OVER (ORDER BY id) AS before\nFROM drinks;", lesson: "sql-22" },
      { want: "Share of the total", code: "SELECT name, ROUND(100.0 * price / SUM(price) OVER (), 1) AS percent\nFROM drinks;", lesson: "sql-37" },
      { want: "Moving average", code: "SELECT id, AVG(price) OVER (\n  ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n) AS trend\nFROM drinks;", lesson: "sql-37" },
    ],
  },
  {
    title: "Change data",
    entries: [
      { want: "Add a row", code: "INSERT INTO drinks (id, name, kind, price)\nVALUES (9, 'Flat white', 'coffee', 4);\n\nSELECT * FROM drinks;", lesson: "sql-25" },
      { want: "Change rows", code: "UPDATE drinks SET price = 5 WHERE id = 2;\n\nSELECT * FROM drinks;", lesson: "sql-25" },
      { want: "Delete rows", code: "DELETE FROM drinks WHERE id = 7;\n\nSELECT * FROM drinks;", lesson: "sql-25" },
      { want: "Add, or update if it's there (upsert)", code: "INSERT INTO drinks VALUES (2, 'Latte', 'coffee', 4.2)\nON CONFLICT (id) DO UPDATE SET price = excluded.price\nRETURNING *;", lesson: "sql-31" },
      { want: "All or nothing (transaction)", code: "BEGIN;\nUPDATE drinks SET price = 0;\nROLLBACK;\n\nSELECT name, price FROM drinks;", lesson: "sql-25" },
    ],
  },
  {
    title: "Build and look after tables",
    entries: [
      { want: "Create a table with rules", code: "CREATE TABLE reviews (\n  id INTEGER PRIMARY KEY,\n  drink_id INTEGER NOT NULL REFERENCES drinks(id),\n  stars INTEGER CHECK (stars BETWEEN 1 AND 5)\n);", lesson: "sql-24" },
      { want: "Add a column", code: "ALTER TABLE customers ADD COLUMN email TEXT;\n\nSELECT * FROM customers;", lesson: "sql-33" },
      { want: "Remove a table", code: "DROP TABLE newsletter;", lesson: "sql-33" },
      { want: "Delete children with their parent (cascade)", code: "CREATE TABLE carts (\n  id INTEGER PRIMARY KEY,\n  customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE\n);", lesson: "sql-34" },
      { want: "Save a query (view)", code: "CREATE VIEW menu AS SELECT name, price FROM drinks;\n\nSELECT * FROM menu;", lesson: "sql-32" },
      { want: "Run SQL when something changes (trigger)", code: "CREATE TABLE goodbyes (name TEXT);\nCREATE TRIGGER say_goodbye AFTER DELETE ON customers\nBEGIN\n  INSERT INTO goodbyes VALUES (OLD.name);\nEND;", lesson: "sql-35" },
      { want: "Make a search fast (index)", code: "CREATE INDEX by_customer ON orders(customer_id);", lesson: "sql-26" },
      { want: "See how a query will run", code: "EXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE customer_id = 2;", lesson: "sql-26" },
    ],
  },
];

/** The same job in other databases. */
export const DIALECTS = {
  columns: ["To do this", "SQLite (here)", "PostgreSQL", "MySQL", "SQL Server"],
  rows: [
    ["First 3 rows", "LIMIT 3", "LIMIT 3", "LIMIT 3", "SELECT TOP 3"],
    ["Glue text", "a || b", "a || b", "CONCAT(a, b)", "CONCAT(a, b)"],
    ["Month of a date", "strftime('%Y-%m', d)", "to_char(d, 'YYYY-MM')", "DATE_FORMAT(d, '%Y-%m')", "FORMAT(d, 'yyyy-MM')"],
    ["Number new rows for you", "INTEGER PRIMARY KEY", "GENERATED ALWAYS AS IDENTITY", "AUTO_INCREMENT", "IDENTITY(1, 1)"],
    ["Add or update", "ON CONFLICT … DO UPDATE", "ON CONFLICT … DO UPDATE", "ON DUPLICATE KEY UPDATE", "MERGE"],
    ["See the plan", "EXPLAIN QUERY PLAN", "EXPLAIN", "EXPLAIN", "SET SHOWPLAN_ALL ON"],
  ],
};

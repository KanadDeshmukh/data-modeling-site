// Every SQL lesson: a short explanation, an example to run, then tasks to solve.
// In the text, `backticks` show code and **stars** make words bold.
import type { Task } from "./engine";

export type SqlLesson = {
  id: string;
  title: string;
  /** One line for the home page. */
  about: string;
  idea: string[];
  example: string;
  /** What to notice when running the example. */
  notice: string;
  picture?: "joins" | "order";
  tasks: Task[];
  word?: { word: string; meaning: string };
};

export type SqlLevel = { id: string; title: string; about: string; lessons: SqlLesson[] };

export const SQL_LEVELS: SqlLevel[] = [
  {
    id: "sql-a",
    title: "SQL 1: Ask simple questions",
    about: "Pick columns, filter rows and sort them.",
    lessons: [
      {
        id: "sql-1",
        title: "Your first question",
        about: "Ask a table for the columns you want.",
        idea: [
          "SQL is the language for asking a database questions. A question is called a **query**.",
          "Every query says what you want and where it is: `SELECT` the columns, `FROM` the table.",
          "A star, `*`, means every column. It's handy for a first look, but naming columns is clearer.",
        ],
        example: "SELECT name, price\nFROM drinks;",
        notice: "You asked for two columns, so you got two columns, for every drink.",
        tasks: [
          { ask: "Show every column of the customers table.", answer: "SELECT * FROM customers", hint: "Use a star, and change the table's name." },
          { ask: "Show just the name and city of every customer.", answer: "SELECT name, city FROM customers", hint: "Put a comma between the two column names." },
        ],
        word: { word: "Query", meaning: "A question you ask a database, written in SQL." },
      },
      {
        id: "sql-2",
        title: "Only some rows",
        about: "Use WHERE to keep the rows you need.",
        idea: [
          "`WHERE` checks every row and keeps the ones where the rule is true.",
          "Put text in single quotes: `'coffee'`. Leave numbers plain: `4`.",
          "You can compare with `=`, `<>` (not equal), `<`, `>`, `<=` and `>=`.",
        ],
        example: "SELECT name, price\nFROM drinks\nWHERE kind = 'coffee';",
        notice: "The kind column decided which rows stayed, even though you didn't ask to see it.",
        tasks: [
          { ask: "Show the name and price of drinks that cost more than 3.5.", answer: "SELECT name, price FROM drinks WHERE price > 3.5", hint: "The rule is `price > 3.5`." },
          { ask: "Show the name and phone of customers who live in Hilltop.", answer: "SELECT name, phone FROM customers WHERE city = 'Hilltop'", hint: "Hilltop is text, so it needs single quotes." },
        ],
      },
      {
        id: "sql-3",
        title: "Mixing rules",
        about: "Combine rules with AND, OR, IN, BETWEEN and LIKE.",
        idea: [
          "`AND` needs both rules to be true. `OR` needs at least one.",
          "`AND` is worked out before `OR`. When you use both, add brackets to say what you mean.",
          "Three shortcuts: `IN ('tea', 'cold')` for a list, `BETWEEN 3 AND 4` for a range that includes both ends, and `LIKE '%latte%'` for text that contains something.",
        ],
        example: "SELECT name, kind, price\nFROM drinks\nWHERE (kind = 'tea' OR kind = 'cold')\n  AND price <= 3;",
        notice: "Take the brackets out and run it again. Chai sneaks in, because the price rule then only applies to cold drinks.",
        tasks: [
          { ask: "Show the names of coffees that cost 4 or less.", answer: "SELECT name FROM drinks WHERE kind = 'coffee' AND price <= 4", hint: "Both rules must be true, so join them with AND." },
          { ask: "Show the names of customers who live in Riverside or Old Town. Try using IN.", answer: "SELECT name FROM customers WHERE city IN ('Riverside', 'Old Town')", hint: "`city IN ('…', '…')`" },
          { ask: "Show the names of all drinks with \"latte\" anywhere in the name.", answer: "SELECT name FROM drinks WHERE name LIKE '%latte%'", hint: "The % sign means \"anything can go here\"." },
        ],
      },
      {
        id: "sql-4",
        title: "Put it in order",
        about: "Sort with ORDER BY and keep the top few.",
        idea: [
          "Without `ORDER BY`, a database can hand back rows in any order it likes. If the order matters, say so.",
          "`ORDER BY price` goes from small to large. Add `DESC` for large to small.",
          "Add a second column to settle ties. `LIMIT 3` keeps only the first three rows.",
        ],
        example: "SELECT name, price\nFROM drinks\nORDER BY price DESC, name\nLIMIT 3;",
        notice: "Iced latte and Mocha cost the same, so the name decides which is first.",
        tasks: [
          { ask: "Show the name and joined date of all customers, newest first.", answer: "SELECT name, joined FROM customers ORDER BY joined DESC", hint: "Newest first means the largest date first.", ordered: true },
          { ask: "Show the name and price of the 2 cheapest drinks. If prices tie, sort by name.", answer: "SELECT name, price FROM drinks ORDER BY price, name LIMIT 2", hint: "Sort by price, then name, then LIMIT.", ordered: true },
        ],
      },
      {
        id: "sql-5",
        title: "New columns and no repeats",
        about: "Calculate, rename, and remove duplicates.",
        idea: [
          "You can calculate in `SELECT`, like `price * 2`. The table itself doesn't change.",
          "`AS` gives a column a readable name.",
          "`SELECT DISTINCT` removes repeated rows from the answer.",
        ],
        example: "SELECT name, price, price * 2 AS price_for_two\nFROM drinks;",
        notice: "price_for_two exists only in this answer. It isn't stored anywhere.",
        tasks: [
          { ask: "For every row in order_items, show the order_id and the quantity times the price_paid. Call it total.", answer: "SELECT order_id, quantity * price_paid AS total FROM order_items", hint: "Multiply with a star: `quantity * price_paid`." },
          { ask: "Show each city that customers live in, once.", answer: "SELECT DISTINCT city FROM customers", hint: "DISTINCT goes straight after SELECT." },
        ],
      },
      {
        id: "sql-6",
        title: "When nothing is there",
        about: "Understand NULL, the empty value that isn't a value.",
        idea: [
          "`NULL` means \"we don't know\" or \"there isn't one\". It is not zero, and it is not empty text.",
          "Because it's unknown, nothing equals it. `phone = NULL` is never true, not even when the phone is NULL.",
          "Ask with `IS NULL` or `IS NOT NULL`. `COALESCE(phone, 'none')` swaps in something else when a value is missing.",
        ],
        example: "SELECT name, COALESCE(phone, 'no phone') AS phone\nFROM customers;",
        notice: "Jun and Omar have no phone saved, so they get the replacement text.",
        tasks: [
          { ask: "Show the names of customers with no phone.", answer: "SELECT name FROM customers WHERE phone IS NULL", hint: "Use IS, not the equals sign.", start: "SELECT name\nFROM customers\nWHERE phone = NULL;" },
          { ask: "Some orders are from walk-ins, so they have no customer. Show the id of every order that does have a customer.", answer: "SELECT id FROM orders WHERE customer_id IS NOT NULL", hint: "Look at customer_id in orders." },
        ],
        word: { word: "NULL", meaning: "A missing or unknown value. Nothing is equal to it, so you check for it with IS NULL." },
      },
      {
        id: "sql-28",
        title: "Tidy up text",
        about: "Join, trim and clean up pieces of text.",
        idea: [
          "`||` glues pieces of text together: `name || ' from ' || city`.",
          "People type in all sorts of ways. `TRIM` removes spaces at both ends, and `LOWER` and `UPPER` make the letters match.",
          "`LENGTH` counts letters, `REPLACE(text, 'a', 'b')` swaps one thing for another, and `SUBSTR(text, 1, 3)` takes the first three letters.",
        ],
        example: "SELECT name,\n       UPPER(name) AS loud,\n       LENGTH(name) AS letters,\n       name || ' (' || kind || ')' AS label\nFROM drinks;",
        notice: "LENGTH counts the space in \"Green tea\" too, so it gives 9.",
        tasks: [
          { ask: "Show one column that says \"Sam from Riverside\", and the same for every other customer.", answer: "SELECT name || ' from ' || city FROM customers", hint: "Remember the spaces inside the quotes: `' from '`." },
          { ask: "The emails in newsletter are messy. Show each id, and the email in small letters without spaces at the ends.", answer: "SELECT id, LOWER(TRIM(email)) FROM newsletter", hint: "Put one function inside the other: `LOWER(TRIM(email))`." },
        ],
      },
      {
        id: "sql-p1",
        title: "Mix it up",
        about: "Three questions that use everything so far.",
        idea: [
          "Nothing new here. This time I won't tell you which part of SQL to use, and choosing is half the skill.",
          "If you're stuck, say the question out loud: **which columns, from where, which rows, in what order?**",
        ],
        example: "SELECT * FROM drinks;",
        notice: "Look at the data before you write. It's a good habit.",
        tasks: [
          { ask: "Show the name, kind and price of every drink that isn't a coffee, cheapest first. If prices tie, sort by name.", answer: "SELECT name, kind, price FROM drinks WHERE kind <> 'coffee' ORDER BY price, name", hint: "`WHERE kind <> 'coffee'`, then sort by two columns.", ordered: true },
          { ask: "Show the name and joined date of the 3 newest customers, newest first.", answer: "SELECT name, joined FROM customers ORDER BY joined DESC LIMIT 3", hint: "Sort by joined, largest first, and stop after 3.", ordered: true },
          { ask: "Show the name and city of customers who have a phone and don't live in Riverside.", answer: "SELECT name, city FROM customers WHERE phone IS NOT NULL AND city <> 'Riverside'", hint: "Two rules with AND. Remember how to ask about NULL." },
        ],
      },
    ],
  },
  {
    id: "sql-b",
    title: "SQL 2: Add things up",
    about: "Count, total and compare groups.",
    lessons: [
      {
        id: "sql-7",
        title: "One number from many rows",
        about: "Use COUNT, SUM, AVG, MIN and MAX.",
        idea: [
          "These functions squash many rows into one answer: `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`.",
          "`COUNT(*)` counts rows. `COUNT(phone)` counts only the rows where phone isn't NULL.",
          "`COUNT(DISTINCT city)` counts different values.",
        ],
        example: "SELECT COUNT(*) AS customers,\n       COUNT(phone) AS with_phone,\n       COUNT(DISTINCT city) AS cities\nFROM customers;",
        notice: "Eight customers, but only six phones. The two NULLs were skipped.",
        tasks: [
          { ask: "Show the cheapest and the most expensive drink price, in that order.", answer: "SELECT MIN(price), MAX(price) FROM drinks", hint: "Use MIN and MAX, with a comma between." },
          { ask: "How much money did the shop take in total? Use order_items.", answer: "SELECT SUM(quantity * price_paid) AS total FROM order_items", hint: "You can put a calculation inside SUM." },
        ],
        word: { word: "Aggregate", meaning: "A function that turns many rows into one value, like SUM or COUNT." },
      },
      {
        id: "sql-29",
        title: "Numbers that surprise you",
        about: "Whole-number division, rounding and percentages.",
        idea: [
          "In this database and several others, dividing two whole numbers gives a **whole number**: `7 / 2` is 3. The rest is thrown away.",
          "Make one side a decimal and it behaves: `7 / 2.0` is 3.5. For percentages, start with `100.0 *`.",
          "`ROUND(value, 2)` rounds to two decimals. Round at the very end, not halfway.",
        ],
        example: "SELECT 7 / 2 AS surprise,\n       7 / 2.0 AS better,\n       ROUND(10 / 3.0, 2) AS neat;",
        notice: "Nothing warned you about the first one. That's why it's worth knowing.",
        tasks: [
          { ask: "Show each drink's name and its price with 10% off, rounded to 2 decimals.", answer: "SELECT name, ROUND(price * 0.9, 2) FROM drinks", hint: "10% off means you pay 0.9 of the price." },
          { ask: "What percentage of customers have a phone? Round it to 1 decimal. The query here says 0!", answer: "SELECT ROUND(100.0 * COUNT(phone) / COUNT(*), 1) FROM customers", hint: "Start with `100.0 *`, so the division isn't between whole numbers.", start: "SELECT COUNT(phone) / COUNT(*) * 100 AS percent\nFROM customers;" },
        ],
      },
      {
        id: "sql-8",
        title: "One answer per group",
        about: "Use GROUP BY to total each group.",
        idea: [
          "`GROUP BY kind` sorts the rows into piles, one for each kind. Then `COUNT` or `SUM` works on each pile.",
          "You get **one row per group**.",
          "So every column in `SELECT` should either be in `GROUP BY` or be inside a function like `SUM`. Many databases refuse anything else. This one allows it and picks a value for you, which is worse!",
        ],
        example: "SELECT kind, COUNT(*) AS drinks, AVG(price) AS average_price\nFROM drinks\nGROUP BY kind;",
        notice: "Eight drinks became three rows, because there are three kinds.",
        tasks: [
          { ask: "Show each city and how many customers live there.", answer: "SELECT city, COUNT(*) FROM customers GROUP BY city", hint: "Make one pile per city, then count each pile." },
          { ask: "Show each drink_id and the total quantity sold, with the most sold first. If they tie, sort by drink_id.", answer: "SELECT drink_id, SUM(quantity) AS sold FROM order_items GROUP BY drink_id ORDER BY sold DESC, drink_id", hint: "Group by drink_id, then ORDER BY the sum.", ordered: true },
        ],
      },
      {
        id: "sql-9",
        title: "Filter the groups",
        about: "HAVING, and the order SQL really works in.",
        picture: "order",
        idea: [
          "`WHERE` throws out **rows** before they are grouped. `HAVING` throws out **groups** afterwards.",
          "You write `SELECT` first, but the database works on it late. That's why `WHERE` can't use a total: it hasn't been worked out yet.",
        ],
        example: "SELECT customer_id, COUNT(*) AS orders\nFROM orders\nWHERE customer_id IS NOT NULL\nGROUP BY customer_id\nHAVING COUNT(*) >= 3;",
        notice: "WHERE removed the walk-ins first. Then HAVING kept only the customers with three or more orders.",
        tasks: [
          { ask: "Show the kinds that have more than 2 drinks, with the number of drinks.", answer: "SELECT kind, COUNT(*) FROM drinks GROUP BY kind HAVING COUNT(*) > 2", hint: "The rule is about a group, so it goes in HAVING." },
          { ask: "Show each order_id with its total (quantity times price_paid), but only orders that come to 10 or more.", answer: "SELECT order_id, SUM(quantity * price_paid) AS total FROM order_items GROUP BY order_id HAVING SUM(quantity * price_paid) >= 10", hint: "Group by order_id, then test the SUM in HAVING." },
        ],
      },
      {
        id: "sql-10",
        title: "If this, then that",
        about: "Sort values into your own labels with CASE.",
        idea: [
          "`CASE` checks rules from top to bottom and uses the first one that's true. `ELSE` catches everything left over.",
          "It works anywhere a value can go, even inside `SUM`. That lets you count several things in one query.",
        ],
        example: "SELECT name,\n       CASE\n         WHEN price < 3 THEN 'cheap'\n         WHEN price <= 4 THEN 'normal'\n         ELSE 'fancy'\n       END AS label\nFROM drinks;",
        notice: "Green tea fits the second rule too, but it stopped at the first rule that was true.",
        tasks: [
          { ask: "Show each customer's name and the word 'yes' if they have a phone, or 'no' if they don't.", answer: "SELECT name, CASE WHEN phone IS NULL THEN 'no' ELSE 'yes' END AS has_phone FROM customers", hint: "`CASE WHEN phone IS NULL THEN … ELSE … END`" },
          { ask: "In one row, show how many drinks cost 4 or more, then how many cost less than 4.", answer: "SELECT SUM(CASE WHEN price >= 4 THEN 1 ELSE 0 END), SUM(CASE WHEN price < 4 THEN 1 ELSE 0 END) FROM drinks", hint: "Turn each row into 1 or 0 with CASE, then SUM it." },
        ],
      },
      {
        id: "sql-p2",
        title: "Count like a shopkeeper",
        about: "Three questions about totals, with no recipe.",
        idea: [
          "Each of these needs groups. Before you write anything, ask: **one row for each what?**",
          "Then decide whether a rule is about single rows (`WHERE`) or whole groups (`HAVING`).",
        ],
        example: "SELECT * FROM order_items;",
        notice: "One row here is one drink on one order.",
        tasks: [
          { ask: "Show each drink_id and the money it made, but only drinks that made 10 or more. Most money first.", answer: "SELECT drink_id, SUM(quantity * price_paid) AS money FROM order_items GROUP BY drink_id HAVING SUM(quantity * price_paid) >= 10 ORDER BY money DESC", hint: "One row for each drink_id. The rule is about the group's total.", ordered: true },
          { ask: "How many orders did each staff member take from 1 May 2026 on? Show staff_id and the count.", answer: "SELECT staff_id, COUNT(*) FROM orders WHERE ordered_on >= '2026-05-01' GROUP BY staff_id", hint: "The date rule is about single rows, so it goes in WHERE. Dates are text here: `'2026-05-01'`." },
          { ask: "For each known customer, show the customer_id, their orders before 1 May 2026, and their orders from 1 May on, side by side.", answer: "SELECT customer_id, SUM(CASE WHEN ordered_on < '2026-05-01' THEN 1 ELSE 0 END) AS before_may, SUM(CASE WHEN ordered_on >= '2026-05-01' THEN 1 ELSE 0 END) AS from_may FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id", hint: "Use CASE inside SUM, once for each column." },
        ],
      },
    ],
  },
  {
    id: "sql-c",
    title: "SQL 3: Joins",
    about: "Bring tables back together, step by step.",
    lessons: [
      {
        id: "sql-11",
        title: "Your first join",
        about: "Match rows from two tables with INNER JOIN.",
        picture: "joins",
        idea: [
          "Good design splits facts into tables. A **join** puts them side by side again when you need them.",
          "`ON` says which rows belong together. Usually a foreign key equals a primary key: `orders.customer_id = customers.id`.",
          "`JOIN` is short for `INNER JOIN`. It keeps **only the rows that find a match**.",
          "Try each kind of join in the picture. Don't worry about remembering them all yet.",
        ],
        example: "SELECT orders.id, customers.name\nFROM orders\nJOIN customers ON orders.customer_id = customers.id;",
        notice: "There are 15 orders but only 13 rows. The two walk-in orders have no customer, so they found no match.",
        tasks: [
          { ask: "Show each order's id and the name of the staff member who took it.", answer: "SELECT orders.id, staff.name FROM orders JOIN staff ON orders.staff_id = staff.id", hint: "Match orders.staff_id with staff.id." },
          { ask: "Show the order_id, the drink's name and the quantity for every row in order_items.", answer: "SELECT order_items.order_id, drinks.name, order_items.quantity FROM order_items JOIN drinks ON order_items.drink_id = drinks.id", hint: "Start FROM order_items and JOIN drinks." },
        ],
        word: { word: "Join", meaning: "Matching rows from two tables so their columns sit side by side." },
      },
      {
        id: "sql-12",
        title: "Join many tables",
        about: "Walk from table to table, one link at a time.",
        idea: [
          "To get from a customer to a drink, follow the links: customers, orders, order_items, drinks.",
          "Each `JOIN` adds one table and needs its own `ON`.",
          "Short names save typing. After `FROM orders AS o` you can write `o.id`.",
        ],
        example: "SELECT o.id, d.name, i.quantity\nFROM orders AS o\nJOIN order_items AS i ON i.order_id = o.id\nJOIN drinks AS d ON d.id = i.drink_id\nWHERE o.ordered_on = '2026-04-01';",
        notice: "Order 102 has two drinks, so it takes up two rows.",
        tasks: [
          { ask: "Show the names of the drinks that customer 3 has ordered, each one once.", answer: "SELECT DISTINCT d.name FROM orders o JOIN order_items i ON i.order_id = o.id JOIN drinks d ON d.id = i.drink_id WHERE o.customer_id = 3", hint: "Go from orders to order_items to drinks. DISTINCT removes repeats." },
          { ask: "Show the customer's name, the date (ordered_on) and the drink's name for every Mocha that a known customer ordered.", answer: "SELECT c.name, o.ordered_on, d.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items i ON i.order_id = o.id JOIN drinks d ON d.id = i.drink_id WHERE d.name = 'Mocha'", hint: "You need all four tables, so three JOINs." },
        ],
      },
      {
        id: "sql-13",
        title: "Keep everyone",
        about: "Use LEFT JOIN when some rows have no match.",
        picture: "joins",
        idea: [
          "Sometimes \"no match\" is just what you need to see. `LEFT JOIN` keeps **every row of the first table**.",
          "When there's no match, the columns from the second table are filled with `NULL`.",
          "Be careful with `WHERE` on the second table. A rule like `orders.ordered_on > '2026-05-01'` throws those NULL rows out again. Put that rule in `ON` instead.",
        ],
        example: "SELECT c.name, o.id AS order_id\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id;",
        notice: "Aisha and Omar are here, with an empty order_id. A plain JOIN would have hidden them.",
        tasks: [
          { ask: "Show every order's id and its customer's name, and keep the walk-in orders too.", answer: "SELECT o.id, c.name FROM orders o LEFT JOIN customers c ON c.id = o.customer_id", hint: "You want to keep every order, so orders goes first." },
          { ask: "Show every customer's id and how many orders they have. Customers with none should show 0.", answer: "SELECT c.id, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id", hint: "COUNT(*) would count the empty row as 1. Count a column from orders instead.", start: "SELECT c.id, COUNT(*)\nFROM customers AS c\nJOIN orders AS o ON o.customer_id = c.id\nGROUP BY c.id;" },
        ],
      },
      {
        id: "sql-14",
        title: "Find what's missing",
        about: "Who never ordered? What never sold?",
        idea: [
          "A `LEFT JOIN` marks the rows without a match by filling them with NULL. Keep only those rows, and you've found what's missing.",
          "The recipe: `LEFT JOIN` the other table, then `WHERE other.id IS NULL`.",
          "This is one of the most useful tricks in SQL. It finds unsold products, unpaid bills and lost records.",
        ],
        example: "SELECT c.name\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id\nWHERE o.id IS NULL;",
        notice: "Aisha and Omar signed up but never bought anything.",
        tasks: [
          { ask: "Show the names of drinks that have never been ordered.", answer: "SELECT d.name FROM drinks d LEFT JOIN order_items i ON i.drink_id = d.id WHERE i.drink_id IS NULL", hint: "Start from drinks, LEFT JOIN order_items." },
          { ask: "Show the names of customers with no orders in May 2026, including those who never ordered. May starts on '2026-05-01'.", answer: "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id AND o.ordered_on >= '2026-05-01' WHERE o.id IS NULL", hint: "Put the date rule in ON, next to the matching rule, with AND." },
        ],
      },
      {
        id: "sql-15",
        title: "A table meets itself",
        about: "Use a self join for managers and pairs.",
        idea: [
          "In staff, `manager_id` points to another row **in the same table**.",
          "To see both people side by side, join the table to itself. Give each copy its own short name, so it's clear which is which.",
          "Read `staff AS person` as \"the staff table, playing the part of the person\".",
        ],
        example: "SELECT person.name, boss.name AS manager\nFROM staff AS person\nJOIN staff AS boss ON person.manager_id = boss.id;",
        notice: "Bean isn't listed as a person, because Bean has no manager.",
        tasks: [
          { ask: "Show every staff member's name and their manager's name, and keep Bean in the list.", answer: "SELECT p.name, b.name FROM staff p LEFT JOIN staff b ON p.manager_id = b.id", hint: "Which kind of join keeps rows without a match?" },
          { ask: "Show pairs of different customers who share a name: the name, then the smaller id, then the larger id.", answer: "SELECT a.name, a.id, b.id FROM customers a JOIN customers b ON a.name = b.name AND a.id < b.id", hint: "Use `a.id < b.id`, so nobody pairs with themselves and each pair shows once." },
        ],
      },
      {
        id: "sql-16",
        title: "The double-counting trap",
        about: "Why a join can make your totals too big.",
        idea: [
          "When one row matches several, a join **repeats** it. Order 102 has two drinks, so after joining order_items it appears twice.",
          "Now `COUNT(*)` counts drinks, not orders. Your number looks fine, and it's wrong.",
          "Before you add anything up, ask: **what does one row mean now?** Then count the right thing, often with `COUNT(DISTINCT …)`.",
        ],
        example: "SELECT COUNT(*) AS row_count,\n       COUNT(DISTINCT o.id) AS real_orders\nFROM orders AS o\nJOIN order_items AS i ON i.order_id = o.id;",
        notice: "There are 15 orders. The join made 22 rows out of them.",
        tasks: [
          { ask: "For each staff_id, show how many orders they took and the total money (quantity times price_paid). Fix the query so it doesn't count orders twice.", answer: "SELECT o.staff_id, COUNT(DISTINCT o.id), SUM(i.quantity * i.price_paid) FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY o.staff_id", hint: "The money is right already. Only the count needs DISTINCT.", start: "SELECT o.staff_id, COUNT(o.id) AS orders, SUM(i.quantity * i.price_paid) AS money\nFROM orders AS o\nJOIN order_items AS i ON i.order_id = o.id\nGROUP BY o.staff_id;" },
          { ask: "Show each customer's id, name and total money spent, for customers who ordered something. Group by id, because two customers are called Priya.", answer: "SELECT c.id, c.name, SUM(i.quantity * i.price_paid) FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items i ON i.order_id = o.id GROUP BY c.id, c.name", hint: "GROUP BY c.id, c.name." },
        ],
        word: { word: "Fan-out", meaning: "When a join repeats rows because one row matches many. It can make totals too big." },
      },
      {
        id: "sql-p3",
        title: "Which join?",
        about: "Pick the right join for each question.",
        idea: [
          "For each question, ask two things: **which tables hold the answer**, and **should rows without a match stay?**",
          "If they should stay, start from the table you want to keep whole and use `LEFT JOIN`.",
        ],
        example: "SELECT * FROM order_items LIMIT 5;",
        notice: "Two ids and two numbers. The names are in other tables.",
        tasks: [
          { ask: "Show every drink's name and how many cups were sold in total. Drinks that never sold should show 0.", answer: "SELECT d.name, COALESCE(SUM(i.quantity), 0) AS sold FROM drinks d LEFT JOIN order_items i ON i.drink_id = d.id GROUP BY d.id, d.name", hint: "Keep every drink. SUM gives NULL when there's nothing to add, and COALESCE can turn that into 0." },
          { ask: "Show the names of staff who took an order with a Mocha in it, each name once.", answer: "SELECT DISTINCT s.name FROM staff s JOIN orders o ON o.staff_id = s.id JOIN order_items i ON i.order_id = o.id JOIN drinks d ON d.id = i.drink_id WHERE d.name = 'Mocha'", hint: "Follow the links: staff, orders, order_items, drinks." },
          { ask: "Show each drink's name and how many different known customers have bought it. Leave out drinks nobody known has bought.", answer: "SELECT d.name, COUNT(DISTINCT o.customer_id) FROM drinks d JOIN order_items i ON i.drink_id = d.id JOIN orders o ON o.id = i.order_id WHERE o.customer_id IS NOT NULL GROUP BY d.id, d.name", hint: "One customer can buy a drink many times, so count DISTINCT customers." },
        ],
      },
    ],
  },
  {
    id: "sql-d",
    title: "SQL 4: Bigger questions",
    about: "Break a hard question into small steps.",
    lessons: [
      {
        id: "sql-17",
        title: "A question inside a question",
        about: "Use one query's answer in another.",
        idea: [
          "\"Which drinks cost more than average?\" is two questions. First find the average, then compare.",
          "Put the first question in brackets, inside the second. That's a **subquery**.",
          "If it returns one value, use it with `>` or `=`. If it returns a list, use it with `IN`.",
        ],
        example: "SELECT name, price\nFROM drinks\nWHERE price > (SELECT AVG(price) FROM drinks);",
        notice: "Run the part in the brackets by itself to see the average it compares with.",
        tasks: [
          { ask: "Show the name of every drink that has the highest price.", answer: "SELECT name FROM drinks WHERE price = (SELECT MAX(price) FROM drinks)", hint: "Compare the price with `(SELECT MAX(price) …)`." },
          { ask: "Show the names of customers who have an order taken by staff member 4. Use IN with a subquery.", answer: "SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE staff_id = 4)", hint: "The inner query lists the customer_ids." },
        ],
        word: { word: "Subquery", meaning: "A query inside another query, written in brackets." },
      },
      {
        id: "sql-18",
        title: "Name your steps",
        about: "Use WITH to write queries people can read.",
        idea: [
          "Brackets inside brackets get hard to read. `WITH` lets you name each step and use it like a table.",
          "Read it from top to bottom, like a recipe. Each step can use the ones before it.",
          "People call these **CTEs**, short for common table expressions.",
        ],
        example: "WITH totals AS (\n  SELECT order_id, SUM(quantity * price_paid) AS total\n  FROM order_items\n  GROUP BY order_id\n)\nSELECT AVG(total) AS average_order\nFROM totals;",
        notice: "First one total per order, then the average of those totals. You can't do both in one simple step.",
        tasks: [
          { ask: "Show the order_id and total of every order whose total is above the average order total.", answer: "WITH totals AS (SELECT order_id, SUM(quantity * price_paid) AS total FROM order_items GROUP BY order_id) SELECT order_id, total FROM totals WHERE total > (SELECT AVG(total) FROM totals)", hint: "Keep the totals step. Then compare with a subquery on totals.", start: "WITH totals AS (\n  SELECT order_id, SUM(quantity * price_paid) AS total\n  FROM order_items\n  GROUP BY order_id\n)\nSELECT order_id, total\nFROM totals;" },
          { ask: "What is the largest number of orders any one known customer has made? Show just that number.", answer: "WITH counts AS (SELECT customer_id, COUNT(*) AS n FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id) SELECT MAX(n) FROM counts", hint: "Step 1 counts the orders for each customer. Step 2 takes the MAX." },
        ],
        word: { word: "CTE", meaning: "A named step at the start of a query, written with WITH." },
      },
      {
        id: "sql-19",
        title: "Does it exist? Stack it up",
        about: "EXISTS, NOT EXISTS and UNION.",
        idea: [
          "`EXISTS` asks a yes-or-no question for each row: is there at least one match? It never repeats rows, unlike a join.",
          "`NOT EXISTS` finds what's missing. It's safer than `NOT IN`, which returns nothing at all if the list contains a NULL.",
          "`UNION` stacks two answers on top of each other and removes repeats. `UNION ALL` keeps them.",
        ],
        example: "SELECT c.name\nFROM customers AS c\nWHERE EXISTS (\n  SELECT 1 FROM orders AS o\n  WHERE o.customer_id = c.id AND o.ordered_on >= '2026-05-01'\n);",
        notice: "The inner query looks at c.id from the outer one, so it's asked again for each customer.",
        tasks: [
          { ask: "Show the names of customers who never ordered, using NOT EXISTS. The NOT IN version here returns nothing!", answer: "SELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)", hint: "`WHERE NOT EXISTS (SELECT 1 FROM orders AS o WHERE …)`", start: "SELECT name\nFROM customers\nWHERE id NOT IN (SELECT customer_id FROM orders);" },
          { ask: "Make one list of all the names in customers and staff, without repeats.", answer: "SELECT name FROM customers UNION SELECT name FROM staff", hint: "Write two SELECTs with UNION between them." },
        ],
      },
      {
        id: "sql-30",
        title: "Compare two lists",
        about: "INTERSECT and EXCEPT.",
        idea: [
          "`UNION` stacks two answers. Its two relatives compare them.",
          "`INTERSECT` keeps the rows that are in **both** answers. `EXCEPT` keeps the rows of the first that are **not in** the second.",
          "Both answers need the same number of columns, and repeats are removed. Unlike `=`, these treat two NULLs as the same.",
        ],
        example: "SELECT customer_id FROM orders\nWHERE ordered_on < '2026-05-01'\nEXCEPT\nSELECT customer_id FROM orders\nWHERE ordered_on >= '2026-05-01';",
        notice: "Customers 4 and 6 ordered in April and haven't been back since.",
        tasks: [
          { ask: "Show the ids of drinks that never sold, using EXCEPT.", answer: "SELECT id FROM drinks EXCEPT SELECT drink_id FROM order_items", hint: "All drink ids, except the ones in order_items." },
          { ask: "Show the customer_ids of known customers who ordered both before 1 May 2026 and from 1 May on. Use INTERSECT.", answer: "SELECT customer_id FROM orders WHERE ordered_on < '2026-05-01' AND customer_id IS NOT NULL INTERSECT SELECT customer_id FROM orders WHERE ordered_on >= '2026-05-01'", hint: "Two lists with INTERSECT between them. Leave out the NULLs in one of them." },
        ],
      },
      {
        id: "sql-20",
        title: "Working with dates",
        about: "Group by month and measure gaps.",
        idea: [
          "Write dates as year-month-day, like `'2026-04-01'`. Written that way, they sort correctly.",
          "To get everything in April, use a start and an end: `>= '2026-04-01'` and `< '2026-05-01'`. It works even if the column also holds a time.",
          "Date functions are different in each database. This one is SQLite: `strftime('%Y-%m', ordered_on)` gives the month, and `julianday(a) - julianday(b)` gives the days between two dates.",
        ],
        example: "SELECT strftime('%Y-%m', ordered_on) AS month,\n       COUNT(*) AS orders\nFROM orders\nGROUP BY month\nORDER BY month;",
        notice: "In PostgreSQL you'd write date_trunc('month', ordered_on). The idea is the same.",
        tasks: [
          { ask: "Show the id and date of every order in April 2026.", answer: "SELECT id, ordered_on FROM orders WHERE ordered_on >= '2026-04-01' AND ordered_on < '2026-05-01'", hint: "On or after the 1st of April, and before the 1st of May." },
          { ask: "For each month, show the month (like 2026-04) and the money taken, earliest month first.", answer: "SELECT strftime('%Y-%m', o.ordered_on) AS month, SUM(i.quantity * i.price_paid) FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY month ORDER BY month", hint: "The date is in orders and the money is in order_items, so join them first.", ordered: true },
        ],
      },
      {
        id: "sql-p4",
        title: "One step at a time",
        about: "Harder questions, solved in small pieces.",
        idea: [
          "When a question feels too big, split it. Give each piece a name with `WITH`, and check it before you go on.",
          "There's often more than one good answer. Yours only has to return the right rows.",
        ],
        example: "SELECT kind, AVG(price) AS average_price\nFROM drinks\nGROUP BY kind;",
        notice: "This could be the first step of the first question.",
        tasks: [
          { ask: "Show the name and price of drinks that cost more than the average of their own kind.", answer: "WITH averages AS (SELECT kind, AVG(price) AS average_price FROM drinks GROUP BY kind) SELECT d.name, d.price FROM drinks d JOIN averages a ON a.kind = d.kind WHERE d.price > a.average_price", hint: "Step 1 is the average for each kind. Step 2 joins drinks to it by kind." },
          { ask: "Show the names of customers who ordered in April 2026, but not in May 2026.", answer: "SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.ordered_on >= '2026-04-01' AND o.ordered_on < '2026-05-01') AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.ordered_on >= '2026-05-01' AND o.ordered_on < '2026-06-01')", hint: "One EXISTS for April, and one NOT EXISTS for May." },
          { ask: "Show the day with the highest sales, and the sales on that day.", answer: "WITH days AS (SELECT o.ordered_on AS day, SUM(i.quantity * i.price_paid) AS sales FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY o.ordered_on) SELECT day, sales FROM days WHERE sales = (SELECT MAX(sales) FROM days)", hint: "Step 1 is the sales of each day. Step 2 keeps the day that equals the MAX." },
        ],
      },
    ],
  },
  {
    id: "sql-e",
    title: "SQL 5: Work like a professional",
    about: "Rankings, trees, and building a database yourself.",
    lessons: [
      {
        id: "sql-21",
        title: "Rank without losing rows",
        about: "Window functions, part one.",
        idea: [
          "`GROUP BY` squashes each group into one row. A **window function** looks at the group and keeps every row.",
          "`OVER (PARTITION BY kind ORDER BY price DESC)` means: within each kind, from the highest price down.",
          "`ROW_NUMBER()` counts 1, 2, 3. `RANK()` gives ties the same place and then skips ahead. `DENSE_RANK()` doesn't skip.",
          "To filter on a rank, calculate it in a `WITH` step first, because `WHERE` runs before window functions.",
        ],
        example: "SELECT kind, name, price,\n       RANK() OVER (PARTITION BY kind ORDER BY price DESC) AS place\nFROM drinks;",
        notice: "Latte and Cappuccino share place 2 among the coffees, so Espresso is 4.",
        tasks: [
          { ask: "Show the kind, name and price of the most expensive drink of each kind.", answer: "WITH ranked AS (SELECT kind, name, price, RANK() OVER (PARTITION BY kind ORDER BY price DESC) AS place FROM drinks) SELECT kind, name, price FROM ranked WHERE place = 1", hint: "Put the ranking in a WITH step, then keep place 1." },
          { ask: "Show each known customer's latest order: customer_id, order id and ordered_on.", answer: "WITH numbered AS (SELECT customer_id, id, ordered_on, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_on DESC, id DESC) AS n FROM orders WHERE customer_id IS NOT NULL) SELECT customer_id, id, ordered_on FROM numbered WHERE n = 1", hint: "Number each customer's orders from the newest, then keep number 1." },
        ],
        word: { word: "Window function", meaning: "A calculation across related rows that keeps every row, written with OVER." },
      },
      {
        id: "sql-22",
        title: "Running totals and changes",
        about: "Window functions, part two.",
        idea: [
          "`SUM(…) OVER (ORDER BY day)` adds up everything so far. That's a running total.",
          "`LAG(sales)` looks at the row before, so you can measure change. `LEAD` looks at the row after.",
          "The first row has nothing before it, so `LAG` gives NULL there.",
        ],
        example: "WITH days AS (\n  SELECT o.ordered_on AS day, SUM(i.quantity * i.price_paid) AS sales\n  FROM orders AS o\n  JOIN order_items AS i ON i.order_id = o.id\n  GROUP BY o.ordered_on\n)\nSELECT day, sales,\n       SUM(sales) OVER (ORDER BY day) AS so_far\nFROM days;",
        notice: "Each row adds its own sales to all the days before it.",
        tasks: [
          { ask: "Show each day, its sales, and the sales of the day before it in the list.", answer: "WITH days AS (SELECT o.ordered_on AS day, SUM(i.quantity * i.price_paid) AS sales FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY o.ordered_on) SELECT day, sales, LAG(sales) OVER (ORDER BY day) FROM days", hint: "Keep the days step and use `LAG(sales) OVER (ORDER BY day)`.", start: "WITH days AS (\n  SELECT o.ordered_on AS day, SUM(i.quantity * i.price_paid) AS sales\n  FROM orders AS o\n  JOIN order_items AS i ON i.order_id = o.id\n  GROUP BY o.ordered_on\n)\nSELECT day, sales\nFROM days;" },
          { ask: "Show each drink's name, its price, and the average price of its kind, on every row.", answer: "SELECT name, price, AVG(price) OVER (PARTITION BY kind) FROM drinks", hint: "AVG can be a window function too. Partition by kind." },
        ],
      },
      {
        id: "sql-23",
        title: "Climb a tree",
        about: "Follow chains of any length with a recursive query.",
        idea: [
          "A self join climbs one step, from a person to their manager. What if you don't know how many steps there are?",
          "`WITH RECURSIVE` starts with some rows, then keeps joining to what it just found, until nothing new turns up.",
          "It has two parts with `UNION ALL` between them: where to **start**, and how to take the **next step**.",
        ],
        example: "WITH RECURSIVE team AS (\n  SELECT id, name, 0 AS depth FROM staff WHERE manager_id IS NULL\n  UNION ALL\n  SELECT s.id, s.name, team.depth + 1\n  FROM staff AS s\n  JOIN team ON s.manager_id = team.id\n)\nSELECT name, depth FROM team;",
        notice: "Bean is at the top with depth 0. Noor works for Tara, who works for Bean, so Noor is at depth 2.",
        tasks: [
          { ask: "Show Noor and everyone above Noor, by name. Noor has id 4.", answer: "WITH RECURSIVE chain AS (SELECT id, name, manager_id FROM staff WHERE id = 4 UNION ALL SELECT s.id, s.name, s.manager_id FROM staff s JOIN chain ON s.id = chain.manager_id) SELECT name FROM chain", hint: "Start with id 4. Each next step finds the row whose id is chain.manager_id." },
          { ask: "Make a list of the numbers from 1 to 10.", answer: "WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n WHERE x < 10) SELECT x FROM n", hint: "Start with `SELECT 1`, then add 1 while the number is less than 10." },
        ],
        word: { word: "Recursive query", meaning: "A query that keeps building on its own results, for trees and chains." },
      },
      {
        id: "sql-24",
        title: "Build your own tables",
        about: "CREATE TABLE, with rules that protect your data.",
        idea: [
          "Now you turn a data model into a real database. Each column gets a name, a type and its rules.",
          "`PRIMARY KEY` names each row. `REFERENCES` makes a foreign key. `NOT NULL` means it must be filled in, `UNIQUE` means no repeats, and `CHECK` tests a rule of your own.",
          "Rules in the database protect the data from every app, script and tired person that touches it.",
        ],
        example: "CREATE TABLE suppliers (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL UNIQUE,\n  rating INTEGER CHECK (rating BETWEEN 1 AND 5)\n);\nINSERT INTO suppliers VALUES (1, 'Bean Farm', 5);\nSELECT * FROM suppliers;",
        notice: "Change the 5 to a 9 and run it again. The database refuses.",
        tasks: [
          { ask: "Create a table called reviews with these columns: id (primary key), drink_id (must be filled in, and points to drinks), and stars (must be filled in, from 1 to 5).", answer: "CREATE TABLE reviews (id INTEGER PRIMARY KEY, drink_id INTEGER NOT NULL REFERENCES drinks(id), stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5))", hint: "`stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5)`", verify: "INSERT INTO reviews (id, drink_id, stars) VALUES (1, 2, 5), (2, 2, 1); SELECT id, drink_id, stars FROM reviews ORDER BY id", mustFail: ["INSERT INTO reviews (id, drink_id, stars) VALUES (3, 2, 6)", "INSERT INTO reviews (id, drink_id, stars) VALUES (4, 99, 3)", "INSERT INTO reviews (id, drink_id, stars) VALUES (5, NULL, 3)", "INSERT INTO reviews (id, drink_id, stars) VALUES (6, 2, NULL)", "INSERT INTO reviews (id, drink_id, stars) VALUES (1, 3, 3)"] },
          { ask: "Create a table called favorites that links customers and drinks, many-to-many. It has customer_id and drink_id. Together they are the primary key, and both are foreign keys.", answer: "CREATE TABLE favorites (customer_id INTEGER NOT NULL REFERENCES customers(id), drink_id INTEGER NOT NULL REFERENCES drinks(id), PRIMARY KEY (customer_id, drink_id))", hint: "Write `PRIMARY KEY (customer_id, drink_id)` on its own line at the end.", verify: "INSERT INTO favorites (customer_id, drink_id) VALUES (1, 2), (1, 3), (2, 2); SELECT customer_id, drink_id FROM favorites ORDER BY 1, 2", mustFail: ["INSERT INTO favorites (customer_id, drink_id) VALUES (1, 2)", "INSERT INTO favorites (customer_id, drink_id) VALUES (99, 2)", "INSERT INTO favorites (customer_id, drink_id) VALUES (1, 99)"] },
        ],
        word: { word: "Constraint", meaning: "A rule the database enforces, like NOT NULL, UNIQUE or CHECK." },
      },
      {
        id: "sql-25",
        title: "Change data safely",
        about: "INSERT, UPDATE, DELETE and transactions.",
        idea: [
          "`INSERT` adds rows, `UPDATE` changes them and `DELETE` removes them.",
          "**Never forget WHERE.** `UPDATE drinks SET price = 5` changes every drink. Run a `SELECT` with the same `WHERE` first, to see which rows you're about to change.",
          "A **transaction** groups changes: `BEGIN`, your changes, then `COMMIT` to keep them or `ROLLBACK` to undo them all. Either everything happens or nothing does.",
        ],
        example: "BEGIN;\nUPDATE drinks SET price = 0;\nROLLBACK;\nSELECT name, price FROM drinks;",
        notice: "Every price became 0, and ROLLBACK brought them all back. Phew!",
        tasks: [
          { ask: "Raise the price of the Latte to 5, and leave the other drinks alone.", answer: "UPDATE drinks SET price = 5 WHERE name = 'Latte'", hint: "`UPDATE drinks SET … WHERE name = 'Latte'`", verify: "SELECT id, name, price FROM drinks ORDER BY id" },
          { ask: "Add order 116 for customer 5, taken by staff member 2 on '2026-05-13', with one Chai (drink 6) at 3.5. Do both inserts in one transaction.", answer: "BEGIN; INSERT INTO orders VALUES (116, 5, 2, '2026-05-13'); INSERT INTO order_items VALUES (116, 6, 1, 3.5); COMMIT;", hint: "Add to orders first, because order_items points to it. Finish with COMMIT.", verify: "SELECT o.id, o.customer_id, o.staff_id, o.ordered_on, i.drink_id, i.quantity, i.price_paid FROM orders o JOIN order_items i ON i.order_id = o.id WHERE o.id > 114 ORDER BY o.id" },
        ],
        word: { word: "Transaction", meaning: "A group of changes that all happen, or don't happen at all." },
      },
      {
        id: "sql-26",
        title: "Make it fast",
        about: "Read the database's plan and add an index.",
        idea: [
          "Without help, a database reads every row to find yours. It's called a **scan**. It's fine for 15 orders and slow for 15 million.",
          "An **index** is like the index of a book: a sorted list that says where to look.",
          "`EXPLAIN QUERY PLAN` shows how the database will find the rows. Look for SCAN (reads everything) or SEARCH (jumps to the right place).",
          "Every index must be updated on each change, so add the ones you need and no more.",
        ],
        example: "EXPLAIN QUERY PLAN\nSELECT * FROM orders WHERE customer_id = 2;",
        notice: "It says SCAN. Add this line at the top and run it again: CREATE INDEX by_customer ON orders(customer_id);",
        tasks: [
          { ask: "The shop often looks up orders by date. Create an index on the ordered_on column of orders. Any name is fine.", answer: "CREATE INDEX orders_by_date ON orders(ordered_on)", hint: "`CREATE INDEX some_name ON table(column)`", verify: "SELECT m.tbl_name, i.name FROM sqlite_master m, pragma_index_info(m.name) i WHERE m.type = 'index' AND m.sql IS NOT NULL ORDER BY 1, 2" },
          { ask: "The query wraps the column in a function, so an index on ordered_on can't help it. Show the same rows (id, ordered_on) by comparing ordered_on directly with a start and an end date.", answer: "SELECT id, ordered_on FROM orders WHERE ordered_on >= '2026-05-01' AND ordered_on < '2026-06-01'", hint: "May runs from '2026-05-01' up to, but not including, '2026-06-01'.", avoid: "strftime", start: "SELECT id, ordered_on\nFROM orders\nWHERE strftime('%Y-%m', ordered_on) = '2026-05';" },
        ],
      },
      {
        id: "sql-27",
        title: "Bean's big questions",
        about: "A bigger project: real questions, no recipes.",
        idea: [
          "Bean wants answers, and nobody tells you which part of SQL to use. That's what the job is like.",
          "Work in small steps: find the tables, join two at a time, check the rows, then add things up.",
          "At each step, ask yourself: **what does one row mean now?**",
        ],
        example: "SELECT * FROM orders LIMIT 5;",
        notice: "Looking at a few rows first is what professionals do, every time.",
        tasks: [
          { ask: "Which drinks earned the most money? Show the name and the money for the top 3, best first.", answer: "SELECT d.name, SUM(i.quantity * i.price_paid) AS money FROM order_items i JOIN drinks d ON d.id = i.drink_id GROUP BY d.id, d.name ORDER BY money DESC LIMIT 3", hint: "Join drinks and order_items, group by drink, sort and limit.", ordered: true },
          { ask: "Which known customers ordered in both April and May? Show their id and name.", answer: "SELECT c.id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.ordered_on >= '2026-04-01' AND o.ordered_on < '2026-05-01') AND EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.ordered_on >= '2026-05-01' AND o.ordered_on < '2026-06-01')", hint: "Use EXISTS twice, or count the different months for each customer." },
          { ask: "For each city, show the city and the money spent by its customers. Include cities where nobody spent anything (as 0), and sort by most money first.", answer: "SELECT c.city, COALESCE(SUM(i.quantity * i.price_paid), 0) AS money FROM customers c LEFT JOIN orders o ON o.customer_id = c.id LEFT JOIN order_items i ON i.order_id = o.id GROUP BY c.city ORDER BY money DESC", hint: "Start from customers and use LEFT JOIN both times.", ordered: true },
        ],
      },
    ],
  },
  {
    id: "sql-f",
    title: "SQL 6: Look after a database",
    about: "Views, safe changes, history and security.",
    lessons: [
      {
        id: "sql-31",
        title: "Add or update in one go",
        about: "Copy rows, and insert without tripping over duplicates.",
        idea: [
          "You can fill a table from a query: `INSERT INTO … SELECT …`. Or make a new one straight away with `CREATE TABLE … AS SELECT …`.",
          "What if a row may already be there? `ON CONFLICT (id) DO UPDATE` changes the old row instead of failing. People call this an **upsert**.",
          "Inside it, `excluded.price` means the price you tried to insert. `RETURNING` shows the rows you just changed.",
        ],
        example: "INSERT INTO drinks (id, name, kind, price)\nVALUES (2, 'Latte', 'coffee', 4.2)\nON CONFLICT (id) DO UPDATE SET price = excluded.price\nRETURNING id, name, price;",
        notice: "Drink 2 was already there, so its price changed and no second Latte appeared.",
        tasks: [
          { ask: "Make a new table called tea_menu with the name and price of every tea, using a query.", answer: "CREATE TABLE tea_menu AS SELECT name, price FROM drinks WHERE kind = 'tea'", hint: "`CREATE TABLE tea_menu AS SELECT …`", verify: "SELECT name, price FROM tea_menu ORDER BY name" },
          { ask: "A new price list arrives: drink 1 (Espresso, coffee) now costs 3.5, and drink 9 is new (Flat white, coffee, 4). Handle both in one statement.", answer: "INSERT INTO drinks (id, name, kind, price) VALUES (1, 'Espresso', 'coffee', 3.5), (9, 'Flat white', 'coffee', 4) ON CONFLICT (id) DO UPDATE SET price = excluded.price", hint: "Insert both rows, then `ON CONFLICT (id) DO UPDATE SET …`.", verify: "SELECT id, name, kind, price FROM drinks ORDER BY id" },
        ],
        word: { word: "Upsert", meaning: "Insert a row, or update it if it's already there, in one statement." },
      },
      {
        id: "sql-32",
        title: "Save a question as a view",
        about: "Give a useful query a name.",
        idea: [
          "If you write the same join every week, save it. A **view** is a query with a name, and you use it like a table.",
          "It stores no data. Each time you ask, it runs the query again, so the answer is always up to date.",
          "Views can also hide things. Give people a view without the private columns, and they never see the real table.",
        ],
        example: "CREATE VIEW order_totals AS\nSELECT order_id, SUM(quantity * price_paid) AS total\nFROM order_items\nGROUP BY order_id;\n\nSELECT * FROM order_totals WHERE total > 10;",
        notice: "The second query is short, because the hard part has a name now.",
        tasks: [
          { ask: "Create a view called public_customers with the id, name and city of each customer, and no phone.", answer: "CREATE VIEW public_customers AS SELECT id, name, city FROM customers", hint: "`CREATE VIEW public_customers AS SELECT …`", verify: "SELECT m.type, p.* FROM sqlite_master m, public_customers p WHERE m.name = 'public_customers' ORDER BY p.id" },
          { ask: "Create a view called drink_sales with two columns: name, and sold (the cups sold in total). Only drinks that sold.", answer: "CREATE VIEW drink_sales AS SELECT d.name AS name, SUM(i.quantity) AS sold FROM drinks d JOIN order_items i ON i.drink_id = d.id GROUP BY d.id, d.name", hint: "Write the query first and check it. Then put CREATE VIEW in front.", verify: "SELECT m.type, s.name, s.sold FROM sqlite_master m, drink_sales s WHERE m.name = 'drink_sales' ORDER BY s.name" },
        ],
        word: { word: "View", meaning: "A saved query with a name. You use it like a table, and it runs again each time." },
      },
      {
        id: "sql-33",
        title: "Change a table's shape",
        about: "Add, rename and remove columns.",
        idea: [
          "Real tables change. `ALTER TABLE` adds, renames or drops a column and keeps the rows.",
          "A new column starts out empty. If it's `NOT NULL`, give it a `DEFAULT`, so the old rows have something to hold.",
          "`DROP TABLE` removes a whole table with everything in it. On a real database, make a backup first.",
        ],
        example: "ALTER TABLE drinks\nADD COLUMN is_vegan INTEGER NOT NULL DEFAULT 0;\n\nSELECT name, is_vegan FROM drinks;",
        notice: "All eight drinks got the default straight away.",
        tasks: [
          { ask: "Add a column called email to customers. Then set it to 'sam@example.com' for customer 1.", answer: "ALTER TABLE customers ADD COLUMN email TEXT; UPDATE customers SET email = 'sam@example.com' WHERE id = 1;", hint: "Two statements, each ending with a semicolon. Don't forget WHERE!", verify: "SELECT id, email FROM customers ORDER BY id" },
          { ask: "Rename the column kind in drinks to category.", answer: "ALTER TABLE drinks RENAME COLUMN kind TO category", hint: "`ALTER TABLE … RENAME COLUMN … TO …`", verify: "SELECT id, category FROM drinks ORDER BY id" },
        ],
      },
      {
        id: "sql-34",
        title: "When a parent row goes",
        about: "What happens to rows that point to something you delete.",
        idea: [
          "Orders point to customers. If a customer is deleted, what should happen to their orders? You decide when you create the link.",
          "Without extra words, the database **refuses** the delete. That's the safest choice.",
          "`ON DELETE CASCADE` deletes the rows that point to it as well. `ON DELETE SET NULL` keeps them and empties the link.",
          "Use CASCADE only when the rows mean nothing without their parent, like the items in a shopping cart.",
        ],
        example: "CREATE TABLE carts (\n  id INTEGER PRIMARY KEY,\n  customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE\n);\nINSERT INTO carts VALUES (1, 5), (2, 1);\n\nDELETE FROM customers WHERE id = 5;\nSELECT * FROM carts;",
        notice: "Aisha is customer 5. Her cart went with her, and nobody had to delete it by hand.",
        tasks: [
          { ask: "Create a table called notes with id (primary key), customer_id and body. When a customer is deleted, their notes should go too.", answer: "CREATE TABLE notes (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE, body TEXT)", hint: "`REFERENCES customers(id) ON DELETE CASCADE`", verify: "INSERT INTO notes (id, customer_id, body) VALUES (1, 5, 'likes tea'), (2, 1, 'no sugar'); DELETE FROM customers WHERE id = 5; SELECT id, customer_id, body FROM notes ORDER BY id" },
          { ask: "Create a table called bookings with id (primary key), customer_id and seats. When a customer is deleted, keep the booking and leave customer_id empty.", answer: "CREATE TABLE bookings (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL, seats INTEGER)", hint: "The booking stays, so it's not CASCADE this time.", verify: "INSERT INTO bookings (id, customer_id, seats) VALUES (1, 5, 2), (2, 1, 4); DELETE FROM customers WHERE id = 5; SELECT id, customer_id, seats FROM bookings ORDER BY id" },
        ],
        word: { word: "Cascade", meaning: "When deleting a row also deletes the rows that point to it." },
      },
      {
        id: "sql-35",
        title: "Let the database react",
        about: "Triggers that run by themselves.",
        idea: [
          "A **trigger** is SQL that runs by itself when a table changes. A common use is keeping a history.",
          "Inside a trigger, `OLD` is the row before the change and `NEW` is the row after it.",
          "Use them sparingly. They work out of sight, and a surprised colleague may spend a day looking for them. Every database writes them a bit differently.",
        ],
        example: "CREATE TABLE price_changes (drink_id, old_price, new_price);\n\nCREATE TRIGGER remember_price\nAFTER UPDATE OF price ON drinks\nBEGIN\n  INSERT INTO price_changes VALUES (OLD.id, OLD.price, NEW.price);\nEND;\n\nUPDATE drinks SET price = 5 WHERE id = 2;\nSELECT * FROM price_changes;",
        notice: "You only changed the price. The trigger wrote the history.",
        tasks: [
          { ask: "This trigger also writes a line when the price is \"changed\" to the same price. Make it run only if the price is really different.", answer: "CREATE TABLE price_changes (drink_id, old_price, new_price); CREATE TRIGGER remember_price AFTER UPDATE OF price ON drinks WHEN OLD.price <> NEW.price BEGIN INSERT INTO price_changes VALUES (OLD.id, OLD.price, NEW.price); END;", hint: "Add `WHEN OLD.price <> NEW.price` just before BEGIN.", start: "CREATE TABLE price_changes (drink_id, old_price, new_price);\n\nCREATE TRIGGER remember_price\nAFTER UPDATE OF price ON drinks\nBEGIN\n  INSERT INTO price_changes VALUES (OLD.id, OLD.price, NEW.price);\nEND;", verify: "UPDATE drinks SET price = price WHERE id = 1; UPDATE drinks SET price = 5 WHERE id = 2; SELECT * FROM price_changes" },
          { ask: "Create a table called goodbyes with one column, name. Then add a trigger that saves a customer's name there after they're deleted.", answer: "CREATE TABLE goodbyes (name TEXT); CREATE TRIGGER say_goodbye AFTER DELETE ON customers BEGIN INSERT INTO goodbyes VALUES (OLD.name); END;", hint: "`AFTER DELETE ON customers`, and the name is in `OLD.name`.", verify: "DELETE FROM customers WHERE id IN (5, 8); SELECT name FROM goodbyes ORDER BY name" },
        ],
        word: { word: "Trigger", meaning: "SQL that runs by itself when rows are added, changed or deleted." },
      },
      {
        id: "sql-36",
        title: "Keep strangers out",
        about: "SQL injection, and who may do what.",
        idea: [
          "An app has a search box. If it glues what people type straight into SQL, a stranger can type SQL. This is **SQL injection**, and it has leaked millions of records.",
          "The cure is to never build SQL out of typed text. Send the text separately, as a **parameter**: `WHERE name = ?`. Every programming language has a way to do this.",
          "Inside SQL, a quote in a piece of text is written twice: `'It''s'`. Parameters take care of that for you.",
          "Also give each person and app only the rights they need. Bigger databases have `GRANT SELECT ON drinks TO intern` for that. SQLite has no users, so you can't try it here.",
        ],
        example: "-- Somebody typed this into the search box:  x' OR '1' = '1\nSELECT name, phone\nFROM customers\nWHERE name = 'x' OR '1' = '1';",
        notice: "They typed one odd name and got every phone number. '1' = '1' is always true.",
        tasks: [
          { ask: "Show the text It's Bean's shop, as one row with one column.", answer: "SELECT 'It''s Bean''s shop'", hint: "Write each quote inside the text twice." },
          { ask: "Count the customers whose name is exactly the odd text x' OR '1' = '1, treating all of it as text. It should find 0.", answer: "SELECT COUNT(*) FROM customers WHERE name = 'x'' OR ''1'' = ''1'", hint: "Double every quote inside the text. Then it's just a strange name.", start: "SELECT COUNT(*)\nFROM customers\nWHERE name = 'x' OR '1' = '1';" },
        ],
        word: { word: "SQL injection", meaning: "An attack where typed text gets run as SQL. Use parameters, and it can't happen." },
      },
      {
        id: "sql-p5",
        title: "Look after the shop",
        about: "Three small jobs for whoever runs the database.",
        idea: [
          "Now you're in charge of the database. Each job uses something from this part or the one before.",
          "Before you change anything, look at the rows you're about to touch.",
        ],
        example: "SELECT * FROM drinks;",
        notice: "Lemonade has never been ordered. That matters for one of these.",
        tasks: [
          { ask: "Create a table called coupons: code (text, the primary key, must be filled in) and percent (must be filled in, from 1 to 50).", answer: "CREATE TABLE coupons (code TEXT PRIMARY KEY NOT NULL, percent INTEGER NOT NULL CHECK (percent BETWEEN 1 AND 50))", hint: "PRIMARY KEY, NOT NULL and CHECK.", verify: "INSERT INTO coupons (code, percent) VALUES ('HELLO', 10), ('BEAN', 50); SELECT code, percent FROM coupons ORDER BY code", mustFail: ["INSERT INTO coupons (code, percent) VALUES ('BIG', 51)", "INSERT INTO coupons (code, percent) VALUES ('NONE', NULL)", "INSERT INTO coupons (code, percent) VALUES (NULL, 10)", "INSERT INTO coupons (code, percent) VALUES ('HELLO', 20)"] },
          { ask: "Create a view called monthly_sales with two columns: month (like 2026-04) and money.", answer: "CREATE VIEW monthly_sales AS SELECT strftime('%Y-%m', o.ordered_on) AS month, SUM(i.quantity * i.price_paid) AS money FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY month", hint: "You wrote this query in the lesson about dates.", verify: "SELECT m.type, s.month, s.money FROM sqlite_master m, monthly_sales s WHERE m.name = 'monthly_sales' ORDER BY s.month" },
          { ask: "In one transaction, raise the price of every tea by 0.5 and take Lemonade off the menu.", answer: "BEGIN; UPDATE drinks SET price = price + 0.5 WHERE kind = 'tea'; DELETE FROM drinks WHERE name = 'Lemonade'; COMMIT;", hint: "BEGIN, UPDATE, DELETE, COMMIT.", verify: "SELECT id, name, price FROM drinks ORDER BY id" },
        ],
      },
    ],
  },
  {
    id: "sql-g",
    title: "SQL 7: Questions from real work",
    about: "Trends, duplicates, streaks, returning customers and JSON.",
    lessons: [
      {
        id: "sql-37",
        title: "Shares and moving averages",
        about: "What part of the total? What's the trend?",
        idea: [
          "`SUM(money) OVER ()`, with empty brackets, is the total of all rows, written next to every row. Divide by it to get a **share**.",
          "A single day jumps up and down. A **moving average** looks at a few rows at a time, so you can see the trend.",
          "`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` means this row and the two before it.",
        ],
        example: "WITH days AS (\n  SELECT o.ordered_on AS day, SUM(i.quantity * i.price_paid) AS sales\n  FROM orders AS o\n  JOIN order_items AS i ON i.order_id = o.id\n  GROUP BY o.ordered_on\n)\nSELECT day, sales,\n       ROUND(AVG(sales) OVER (\n         ORDER BY day\n         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n       ), 2) AS trend\nFROM days;",
        notice: "The first two rows have fewer days to look back on, so they average what's there.",
        tasks: [
          { ask: "Show each drink_id, the money it made, and its share of all the money as a percentage, rounded to 1 decimal.", answer: "WITH sold AS (SELECT drink_id, SUM(quantity * price_paid) AS money FROM order_items GROUP BY drink_id) SELECT drink_id, money, ROUND(100.0 * money / SUM(money) OVER (), 1) FROM sold", hint: "First the money for each drink in a WITH step. Then divide by `SUM(money) OVER ()`." },
          { ask: "Show each day, its sales, and the total so far in that month. The total starts again each month.", answer: "WITH days AS (SELECT o.ordered_on AS day, SUM(i.quantity * i.price_paid) AS sales FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY o.ordered_on) SELECT day, sales, SUM(sales) OVER (PARTITION BY strftime('%Y-%m', day) ORDER BY day) FROM days", hint: "`PARTITION BY strftime('%Y-%m', day)` makes it start again each month.", start: "WITH days AS (\n  SELECT o.ordered_on AS day, SUM(i.quantity * i.price_paid) AS sales\n  FROM orders AS o\n  JOIN order_items AS i ON i.order_id = o.id\n  GROUP BY o.ordered_on\n)\nSELECT day, sales\nFROM days;" },
        ],
        word: { word: "Moving average", meaning: "The average of a row and a few of its neighbors, used to see a trend through the noise." },
      },
      {
        id: "sql-38",
        title: "Turn a table on its side",
        about: "Rows to columns, and back again.",
        idea: [
          "Reports often want one column for each month or kind. People call it a **pivot**.",
          "SQL has to know the columns in advance, so you write one `SUM(CASE …)` for each.",
          "Going the other way, from columns to rows, is one `SELECT` for each column with `UNION ALL` between them. Rows are nearly always easier to work with.",
        ],
        example: "SELECT strftime('%Y-%m', o.ordered_on) AS month,\n       SUM(CASE WHEN d.kind = 'coffee' THEN i.quantity ELSE 0 END) AS coffee,\n       SUM(CASE WHEN d.kind = 'tea' THEN i.quantity ELSE 0 END) AS tea,\n       SUM(CASE WHEN d.kind = 'cold' THEN i.quantity ELSE 0 END) AS cold\nFROM orders AS o\nJOIN order_items AS i ON i.order_id = o.id\nJOIN drinks AS d ON d.id = i.drink_id\nGROUP BY month;",
        notice: "Two months became two rows, and three kinds became three columns.",
        tasks: [
          { ask: "For each drink that sold, show its name, the cups sold before 1 May 2026, and the cups sold from 1 May on.", answer: "SELECT d.name, SUM(CASE WHEN o.ordered_on < '2026-05-01' THEN i.quantity ELSE 0 END), SUM(CASE WHEN o.ordered_on >= '2026-05-01' THEN i.quantity ELSE 0 END) FROM drinks d JOIN order_items i ON i.drink_id = d.id JOIN orders o ON o.id = i.order_id GROUP BY d.id, d.name", hint: "Join all three, group by drink, and write one SUM(CASE …) for each period." },
          { ask: "This little table has a column for each kind. Turn it into rows: month, kind ('coffee' or 'tea'), cups.", answer: "WITH wide(month, coffee, tea) AS (VALUES ('2026-04', 5, 3), ('2026-05', 7, 2)) SELECT month, 'coffee', coffee FROM wide UNION ALL SELECT month, 'tea', tea FROM wide", hint: "One SELECT for coffee, one for tea, and UNION ALL between them.", start: "WITH wide(month, coffee, tea) AS (\n  VALUES ('2026-04', 5, 3), ('2026-05', 7, 2)\n)\nSELECT * FROM wide;" },
        ],
        word: { word: "Pivot", meaning: "Turning values from rows into columns, such as one column for each month." },
      },
      {
        id: "sql-39",
        title: "Hunt down duplicates",
        about: "Find rows that repeat, and keep just one.",
        idea: [
          "Sooner or later, the same thing is in a table twice. To find it, group by what should be unique and keep the groups with more than one row.",
          "\"The same\" often needs cleaning first. ' Sam@Example.com ' and 'sam@example.com' are one person.",
          "Before you delete, decide **which copy to keep**, such as the oldest. Afterwards, add a `UNIQUE` rule so it can't happen again.",
        ],
        example: "SELECT LOWER(TRIM(email)) AS clean, COUNT(*) AS copies\nFROM newsletter\nGROUP BY clean\nHAVING COUNT(*) > 1;",
        notice: "Without the cleaning, this would have found nothing. Try it with just email.",
        tasks: [
          { ask: "For each person on the newsletter, show the smallest id and their cleaned email (small letters, no spaces at the ends).", answer: "SELECT MIN(id), LOWER(TRIM(email)) AS clean FROM newsletter GROUP BY clean", hint: "Group by the cleaned email and take MIN(id)." },
          { ask: "Delete the duplicates from newsletter. For each cleaned email, keep the row with the smallest id.", answer: "DELETE FROM newsletter WHERE id NOT IN (SELECT MIN(id) FROM newsletter GROUP BY LOWER(TRIM(email)))", hint: "Delete the rows whose id is not in the list of ids to keep.", verify: "SELECT id, email FROM newsletter ORDER BY id" },
        ],
      },
      {
        id: "sql-40",
        title: "Streaks and gaps",
        about: "Days in a row, and the silence between them.",
        idea: [
          "\"How many days in a row did we sell something?\" The trick is lovely: number the days 1, 2, 3, and take that number away from the date.",
          "While days follow each other, both grow by one, so the difference **stays the same**. When a day is missing, it jumps. Group by the difference and you have your streaks.",
          "For gaps, use `LAG` to look at the day before. `julianday` turns a date into a number, so you can subtract.",
        ],
        example: "WITH days AS (\n  SELECT DISTINCT ordered_on AS day FROM orders\n)\nSELECT day,\n       ROW_NUMBER() OVER (ORDER BY day) AS n,\n       julianday(day) - ROW_NUMBER() OVER (ORDER BY day) AS streak\nFROM days;",
        notice: "Look down the last column. The first three days share a number, because they follow each other.",
        tasks: [
          { ask: "For each streak, show its first day, its last day and how many days it lasted.", answer: "WITH days AS (SELECT DISTINCT ordered_on AS day FROM orders), marked AS (SELECT day, julianday(day) - ROW_NUMBER() OVER (ORDER BY day) AS streak FROM days) SELECT MIN(day), MAX(day), COUNT(*) FROM marked GROUP BY streak", hint: "Put the example in a WITH step, then group by streak.", start: "WITH days AS (\n  SELECT DISTINCT ordered_on AS day FROM orders\n), marked AS (\n  SELECT day,\n         julianday(day) - ROW_NUMBER() OVER (ORDER BY day) AS streak\n  FROM days\n)\nSELECT * FROM marked;" },
          { ask: "Show each day with orders, and how many days had passed since the one before. The first day has nothing (NULL).", answer: "WITH days AS (SELECT DISTINCT ordered_on AS day FROM orders) SELECT day, julianday(day) - julianday(LAG(day) OVER (ORDER BY day)) FROM days", hint: "`julianday(day) - julianday(LAG(day) OVER (ORDER BY day))`" },
        ],
      },
      {
        id: "sql-41",
        title: "Do people come back?",
        about: "Group customers by when they started.",
        idea: [
          "A total can grow while customers quietly leave. To see it, group people by **when they first came**. Such a group is a **cohort**.",
          "Step 1: find each customer's first month with `MIN`. Step 2: see what each group did later.",
          "The share that comes back is called **retention**. Many businesses watch it more closely than sales.",
        ],
        example: "SELECT customer_id, MIN(ordered_on) AS first_order\nFROM orders\nWHERE customer_id IS NOT NULL\nGROUP BY customer_id;",
        notice: "One row for each customer. This is the step everything else builds on.",
        tasks: [
          { ask: "For each month (like 2026-04), show how many customers made their very first order in it.", answer: "WITH firsts AS (SELECT customer_id, MIN(ordered_on) AS first_order FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id) SELECT strftime('%Y-%m', first_order) AS month, COUNT(*) FROM firsts GROUP BY month", hint: "Put the example in a WITH step. Then group by the month of first_order." },
          { ask: "In one row, show how many customers first ordered in April 2026, and how many of those ordered again from 1 May 2026 on.", answer: "WITH firsts AS (SELECT customer_id, MIN(ordered_on) AS first_order FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id) SELECT COUNT(*), SUM(CASE WHEN EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = f.customer_id AND o.ordered_on >= '2026-05-01') THEN 1 ELSE 0 END) FROM firsts f WHERE first_order >= '2026-04-01' AND first_order < '2026-05-01'", hint: "Keep the April starters. Then count them all, and count those where a later order EXISTS." },
        ],
        word: { word: "Cohort", meaning: "A group of people who started at the same time, followed to see what they do later." },
      },
      {
        id: "sql-42",
        title: "Data inside data",
        about: "Read JSON stored in a column.",
        idea: [
          "Websites often send data as **JSON**: text with names and values, like `{\"drink\": \"Latte\"}`. Many databases can look inside it.",
          "`details ->> '$.drink'` takes one value out. The `$` means the whole piece, and `.drink` steps inside.",
          "A JSON list can become rows. `json_each` makes one row for each thing in the list.",
          "It's handy for data that arrives in odd shapes. If you search by a value all the time, give it a real column.",
        ],
        example: "SELECT id,\n       details ->> '$.name' AS name,\n       details ->> '$.drink' AS drink\nFROM web_orders;",
        notice: "Run SELECT * FROM web_orders to see the text these came from.",
        tasks: [
          { ask: "Show the id and the size of each web order. The name inside the JSON is size.", answer: "SELECT id, details ->> '$.size' FROM web_orders", hint: "`details ->> '$.size'`" },
          { ask: "Show one row for each extra: the web order's id and the extra.", answer: "SELECT w.id, e.value FROM web_orders w, json_each(w.details, '$.extras') e", hint: "`FROM web_orders AS w, json_each(w.details, '$.extras') AS e`, and the extra is in `e.value`." },
        ],
        word: { word: "JSON", meaning: "A way to write data as text with names and values. Many databases can store it and look inside." },
      },
      {
        id: "sql-p6",
        title: "The kind they ask in interviews",
        about: "Three famous questions.",
        idea: [
          "Questions like these turn up in job interviews again and again. They're really about working in steps.",
          "Say out loud what each step returns, and what one row means. Interviewers care about that as much as the answer.",
        ],
        example: "SELECT DISTINCT price FROM drinks ORDER BY price DESC;",
        notice: "A good start for the first question.",
        tasks: [
          { ask: "Show the second highest price on the menu, as one number. Several drinks share the highest one.", answer: "SELECT DISTINCT price FROM drinks ORDER BY price DESC LIMIT 1 OFFSET 1", hint: "`LIMIT 1 OFFSET 1` skips one row. Or take the MAX of the prices below the MAX." },
          { ask: "For each month, show the month (like 2026-04), the name of the drink that sold the most cups, and the cups. If drinks tie, show them all.", answer: "WITH sold AS (SELECT strftime('%Y-%m', o.ordered_on) AS month, d.name, SUM(i.quantity) AS cups FROM orders o JOIN order_items i ON i.order_id = o.id JOIN drinks d ON d.id = i.drink_id GROUP BY month, d.id, d.name), ranked AS (SELECT month, name, cups, RANK() OVER (PARTITION BY month ORDER BY cups DESC) AS place FROM sold) SELECT month, name, cups FROM ranked WHERE place = 1", hint: "Step 1: cups for each month and drink. Step 2: RANK within each month. Step 3: keep place 1." },
          { ask: "Show the id of each known customer whose last order was more than 20 days before '2026-05-15', and the number of days since then.", answer: "SELECT customer_id, julianday('2026-05-15') - julianday(MAX(ordered_on)) FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id HAVING julianday('2026-05-15') - julianday(MAX(ordered_on)) > 20", hint: "Group by customer, find the MAX date, and test the difference in HAVING." },
        ],
      },
    ],
  },
];

export const SQL_LESSONS = SQL_LEVELS.flatMap((level) => level.lessons);

// The chapters, meant to be read like a short book. There is one for each part of the path.
// In the text, `backticks` show code and **stars** make words bold.
import type { Grid } from "../scenarios/lessons";

export type Block =
  | string
  | { table: Grid }
  /** SQL that runs on the coffee shop's database. A test checks that the result shown is the real one. */
  | { sql: string; result?: Grid }
  /** SQL that is only there to be read, because it builds its own tables. */
  | { build: string }
  | { list: string[] }
  | { note: string };

export type Chapter = {
  id: string;
  /** The part of the path this chapter belongs to. */
  stage: string;
  title: string;
  intro: string;
  sections: { heading: string; blocks: Block[] }[];
  check: { ask: string; answer: string }[];
};

const g = (title: string, columns: string[], rows: (string | number)[][]): Grid => ({ title, columns, rows });

export const CHAPTERS: Chapter[] = [
  {
    id: "read-1",
    stage: "design-1",
    title: "Why one big sheet goes wrong",
    intro: "Almost everyone starts with a spreadsheet. This chapter is about the moment it stops being enough, and what to do then.",
    sections: [
      {
        heading: "It starts out fine",
        blocks: [
          "Imagine you run a small coffee shop and write every order on one line of a sheet: who bought it, their phone number, the drink and the price. You can read it at a glance. For a week, it's perfect.",
          { table: g("orders", ["order", "customer", "phone", "drink", "price"], [[101, "Sam", "555-0118", "Espresso", "$3"], [102, "Priya", "555-0142", "Latte", "$4"], [104, "Priya", "555-0142", "Mocha", "$4.50"]]) },
          "Then Priya gets a new phone number. You change it on order 102, someone calls you to the counter, and you forget order 104. Now the sheet says Priya has two numbers. Which one is right? The sheet can't tell you, and in a month you won't remember.",
          "Nothing about this is your fault. The sheet asked you to keep two copies of one fact in step, forever, by hand.",
        ],
      },
      {
        heading: "One fact, one place",
        blocks: [
          "The cure is simple to say: **write each fact down once**. Priya's phone number is a fact about Priya, not about an order. So Priya gets a row in a table of customers, and each order just says which customer it belongs to.",
          { table: g("customers", ["id", "name", "phone"], [[1, "Sam", "555-0118"], [2, "Priya", "555-0177"]]) },
          { table: g("orders", ["order", "customer id", "drink", "price"], [[101, 1, "Espresso", "$3"], [102, 2, "Latte", "$4"], [104, 2, "Mocha", "$4.50"]]) },
          "Change the number once and every order is right, because there's only one copy to be right or wrong. That's the whole trick, and most of data modeling grows out of it.",
        ],
      },
      {
        heading: "Why the id matters",
        blocks: [
          "Why not link orders by name? Because one day a second Priya walks in. Names repeat, and they change. An **id** is a number you hand out yourself. It means nothing, and that's its strength: nobody ever has a reason to change it.",
          "The id in customers is the **primary key**. The customer id in orders, which points to it, is a **foreign key**. The words sound technical, but you've used both ideas before: a coat check gives you a numbered ticket, and the ticket points to your coat.",
        ],
      },
      {
        heading: "Three shapes of link",
        blocks: [
          "Once you have tables, you need to know how they belong together. Ask the question in both directions: how many orders can a customer have? How many customers can an order have?",
          {
            list: [
              "**One to many.** A customer has many orders, and each order has one customer. Put the link on the \"many\" side, so each order holds a customer id.",
              "**Many to many.** An order has many drinks, and a drink is in many orders. Neither side can hold the link, so you add a table in the middle, with one row for each pair.",
              "**One to one.** Each person has one passport record. This is rarer, and often the two tables could simply be one.",
            ],
          },
          "If you ever catch yourself adding columns called drink 1, drink 2 and drink 3, stop. That's a many-to-many link asking for its own table.",
        ],
      },
      {
        heading: "The exception that isn't one",
        blocks: [
          "If the price of a latte lives only in the menu, last year's receipts will change when the menu does. So write the price paid on the order too. It looks like a copy, but it's a different fact: today's price is about the drink, and the price paid is about that one sale.",
          { note: "A good test: if this fact changes tomorrow, should the old rows change with it? If not, the old value is history, and history deserves its own place." },
        ],
      },
    ],
    check: [
      { ask: "A vet writes the owner's phone number next to every visit. What will go wrong?", answer: "When the owner changes numbers, some visits will be missed, and the sheet will show two different numbers. The phone belongs in an owners table." },
      { ask: "Students take many classes, and classes have many students. Where does the link go?", answer: "In a table in the middle, with a student id and a class id on each row. It's also the natural home for the grade, because a grade is about that pair." },
    ],
  },
  {
    id: "read-2",
    stage: "sql-a",
    title: "How to ask a database a question",
    intro: "SQL looks like code, but it reads almost like a sentence. This chapter teaches you to hear that sentence.",
    sections: [
      {
        heading: "Say what you want, not how to get it",
        blocks: [
          "With most programming, you give the computer steps: open this, look at each line, keep the ones that match. SQL is different. You describe the answer, and the database works out the steps.",
          "Say you want to know which coffees are on the menu, and what they cost. In plain words: \"show me the name and price, from the drinks, where the kind is coffee.\" In SQL, you write nearly the same thing.",
          { sql: "SELECT name, price\nFROM drinks\nWHERE kind = 'coffee';", result: g("result", ["name", "price"], [["Espresso", 3], ["Latte", 4], ["Mocha", 4.5], ["Cappuccino", 4]]) },
          "`SELECT` picks the columns, `FROM` names the table, and `WHERE` decides which rows stay. A great many everyday questions need nothing more.",
        ],
      },
      {
        heading: "Rules about rows",
        blocks: [
          "`WHERE` looks at one row at a time and asks a yes-or-no question. If the answer is yes, the row stays. You can join questions together with `AND` and `OR`, just as in speech.",
          "But speech is sloppy, and SQL isn't. If you say \"tea or cold drinks under four dollars\", a friend guesses what you mean. SQL works out `AND` before `OR`, so without brackets it reads \"any tea at all, or a cold drink under four dollars\". When you mix the two, use brackets, even when you think you don't need them. The next person will thank you.",
        ],
      },
      {
        heading: "The strange case of nothing",
        blocks: [
          "Two of the shop's customers never gave a phone number. The database stores `NULL` there, which means \"we don't know\", or \"there isn't one\".",
          "It causes more confusion than anything else in beginner SQL. Here's the reason: if you don't know Jun's number, and you don't know Omar's, are the two the same? You can't say. So the database won't say yes either, and `phone = NULL` is never true. You have to ask in a different way.",
          { sql: "SELECT name\nFROM customers\nWHERE phone IS NULL;", result: g("result", ["name"], [["Jun"], ["Omar"]]) },
          "Watch out for its quiet side effect too. `WHERE city <> 'Riverside'` leaves out customers whose city is unknown, because \"unknown\" isn't clearly different from Riverside.",
        ],
      },
      {
        heading: "Order is something you ask for",
        blocks: [
          "Tables have no natural order. Your rows may come back neatly sorted a hundred times, and differently the next. If the order matters, write `ORDER BY`. If you want the top three, write `ORDER BY` and then `LIMIT 3`. A `LIMIT` without an order just gives you any three rows.",
          { note: "When a query gives a strange answer, take things away. Remove the WHERE and look at the rows. Then add your rules back one at a time, and see which one surprises you." },
        ],
      },
    ],
    check: [
      { ask: "Why does `WHERE phone = NULL` return no rows, even though two phones are missing?", answer: "NULL means unknown, and nothing is known to be equal to it. Use `IS NULL`." },
      { ask: "Your query uses `LIMIT 5` with no `ORDER BY`. What do you get?", answer: "Any five rows. It might look like the first five, but the database never promised that." },
    ],
  },
  {
    id: "read-3",
    stage: "sql-b",
    title: "From rows to answers",
    intro: "Nobody wants to read ten thousand orders. They want to know how business is going. This chapter is about turning many rows into a few useful numbers.",
    sections: [
      {
        heading: "Squash everything",
        blocks: [
          "The simplest summary puts the whole table into one row. `COUNT` counts, `SUM` adds, `AVG` finds the average, and `MIN` and `MAX` find the ends.",
          { sql: "SELECT COUNT(*) AS customers,\n       COUNT(phone) AS with_phone\nFROM customers;", result: g("result", ["customers", "with_phone"], [[8, 6]]) },
          "Look at the difference between the two. `COUNT(*)` counts rows. `COUNT(phone)` counts the rows that have a phone. Mixing them up is one of the most common ways to get a number that's slightly wrong, which is worse than one that's obviously wrong.",
        ],
      },
      {
        heading: "Make piles",
        blocks: [
          "Usually you want one number for each something: for each city, each month, each drink. Think of sorting receipts into piles on a table. `GROUP BY city` makes the piles, and `COUNT` or `SUM` then looks at each pile and gives you one row for it.",
          { sql: "SELECT city, COUNT(*) AS customers\nFROM customers\nGROUP BY city\nORDER BY city;", result: g("result", ["city", "customers"], [["Hilltop", 3], ["Old Town", 2], ["Riverside", 3]]) },
          "This also explains a rule that annoys people at first. After grouping, you can't ask for a customer's name, because a pile has three names in it. Which one should the database show? Either group by it as well, or summarize it.",
        ],
      },
      {
        heading: "Rules for rows, rules for piles",
        blocks: [
          "`WHERE` throws out single receipts before you make piles. `HAVING` throws out whole piles afterwards. So \"only orders from May\" is a `WHERE`, and \"only customers with three or more orders\" is a `HAVING`.",
          { sql: "SELECT customer_id, COUNT(*) AS orders\nFROM orders\nWHERE customer_id IS NOT NULL\nGROUP BY customer_id\nHAVING COUNT(*) >= 3\nORDER BY orders DESC, customer_id;", result: g("result", ["customer_id", "orders"], [[2, 4], [1, 3], [3, 3]]) },
          "It helps to know that the database doesn't work in the order you write. It finds the table, throws out rows, makes piles, throws out piles, works out your columns, and sorts last. Many confusing error messages make sense once you know that.",
        ],
      },
      {
        heading: "Be suspicious of averages",
        blocks: [
          "An average hides things. If one table orders a single espresso and another orders nine cakes, the \"average order\" describes nobody. Before you trust an average, look at the count, the smallest and the largest beside it.",
          { note: "Before you write any grouped query, finish this sentence: \"I want one row for each …\". The words that go there are your GROUP BY." },
        ],
      },
    ],
    check: [
      { ask: "\"Drinks that sold more than 10 cups in April.\" Which part is WHERE, and which is HAVING?", answer: "April is about single orders, so it's a WHERE. More than 10 cups is about each drink's total, so it's a HAVING." },
      { ask: "You group orders by month and also select the customer's name. What's wrong?", answer: "Each month has many customers. Some databases refuse, and some pick one name for you, which is a wrong answer that looks right." },
    ],
  },
  {
    id: "read-4",
    stage: "sql-c",
    title: "Putting tables back together",
    intro: "You split your data into tidy tables. Now somebody asks a question that needs three of them at once. That's what joins are for.",
    sections: [
      {
        heading: "A join is a matching game",
        blocks: [
          "Lay the orders on the left side of your desk and the customers on the right. For each order, look at its customer id and find the customer with that id. Put the two side by side. When you've done that for each order, you have joined the tables.",
          { sql: "SELECT o.id, c.name\nFROM orders AS o\nJOIN customers AS c ON c.id = o.customer_id\nWHERE o.ordered_on = '2026-04-03';", result: g("result", ["id", "name"], [[104, "Priya"], [105, "Leo"]]) },
          "`ON` is the matching rule. Most of the time it says that a foreign key equals a primary key, which is why it pays to design those links well. If you ever need a clever rule to join two tables, the design may be missing something.",
        ],
      },
      {
        heading: "What happens to the ones without a partner?",
        blocks: [
          "This is the only real difference between the kinds of join. Some orders are from walk-ins, with no customer. Some customers never ordered. Do they stay or go?",
          {
            list: [
              "`JOIN` keeps only the pairs. Anyone without a partner leaves.",
              "`LEFT JOIN` keeps everyone from the first table, and fills the gaps with NULL.",
              "`RIGHT JOIN` does the same for the second table. Most people swap the tables and write a `LEFT JOIN` instead, because it's easier to read.",
              "`FULL JOIN` keeps everyone from both sides.",
            ],
          },
          "So pick a join by asking what a missing match means to you. For \"which drinks did we sell?\", unmatched rows are noise. For \"which customers never came back?\", they are the answer.",
          { sql: "SELECT c.name\nFROM customers AS c\nLEFT JOIN orders AS o ON o.customer_id = c.id\nWHERE o.id IS NULL;", result: g("result", ["name"], [["Aisha"], ["Omar"]]) },
        ],
      },
      {
        heading: "The trap that catches professionals",
        blocks: [
          "Order 102 has two drinks. Join orders to its items and order 102 turns up twice, once for each drink. That's correct. But if you now count rows, you count that order twice, and if you add up a delivery fee stored on the order, you charge it twice.",
          { sql: "SELECT COUNT(*) AS row_count,\n       COUNT(DISTINCT o.id) AS real_orders\nFROM orders AS o\nJOIN order_items AS i ON i.order_id = o.id;", result: g("result", ["row_count", "real_orders"], [[22, 15]]) },
          "No error appears. The number is just too big, and it goes into a report, and someone makes a decision with it. After each join, ask what one row means now. It's the most valuable habit in this whole course.",
          { note: "Build long joins one table at a time. Run it after each one and check the number of rows. If it jumps and you don't know why, stop there." },
        ],
      },
    ],
    check: [
      { ask: "You want every drink with its total sales, including drinks nobody bought. Which join, and which table first?", answer: "Start from drinks and `LEFT JOIN` the order items. A plain join would hide the drinks without sales." },
      { ask: "After joining orders to order items, your total of delivery fees doubled. Why?", answer: "Orders with several items now appear on several rows, so their fee is added once for each item." },
    ],
  },
  {
    id: "read-5",
    stage: "design-2",
    title: "The rules, and why they exist",
    intro: "You'll hear people talk about normal forms as if they were laws. They're closer to good kitchen habits: each one exists because somebody once made a mess.",
    sections: [
      {
        heading: "Three habits with grand names",
        blocks: [
          "The **first normal form** says one value in each cell. If a cell holds \"vegan, iced, new\", the database sees one piece of text. It can't count the vegan drinks or stop someone typing \"vegn\".",
          "The **second** matters when a key has two parts, like an order and a drink. Everything else in that row should depend on both. The quantity does. The drink's name doesn't, as it depends only on the drink, so it belongs in the drinks table.",
          "The **third** says no facts about other facts. If a customer's row holds their city and the city's delivery fee, the fee is really about the city. Raise it, and you're editing hundreds of customers.",
          "All three are the idea from the first chapter, applied more carefully. People squeeze them into one line: every fact depends on **the key, the whole key, and nothing but the key**.",
        ],
      },
      {
        heading: "Let the database say no",
        blocks: [
          "Your app may check that a price is above zero. But next year there's a second app, and an import from a spreadsheet, and a tired person fixing something by hand at midnight. The database is the one door they all go through, so put the important rules there.",
          { build: "CREATE TABLE drinks (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL UNIQUE,\n  price REAL NOT NULL CHECK (price > 0)\n);" },
          "Read it aloud. Each drink has an id. It must have a name, and no two share one. It must have a price, and it's more than zero. That's a business rule, written where nobody can forget it.",
        ],
      },
      {
        heading: "Empty should mean empty",
        blocks: [
          "When a form insists on a phone number, people type 000. Soon your data says that three customers share a phone, and a computer somewhere is patiently calling it. If something can really be missing, allow it to be missing. If it can't, make it required. Made-up values are worse than gaps, because they look like facts.",
        ],
      },
      {
        heading: "Speed comes after correctness",
        blocks: [
          "With ten million orders, finding one customer's orders means reading them all, unless there's an **index**: a sorted list that says where to look, like the one at the back of a book. Each index makes some questions quick and makes saving a little slower. So add one because people really ask that question, not because it might help one day.",
          "And when you change a live database, go in small steps. Add the new column. Copy the data. Move each app over. Only when nothing uses the old column, remove it. It's slower, and at every step but the last you can still turn back.",
          { note: "You don't have to name the normal forms to use them. Ask of each column: \"what is this a fact about?\" If the answer isn't \"this row's key\", move it." },
        ],
      },
    ],
    check: [
      { ask: "A books table holds the publisher's website. Which habit does it break?", answer: "The third. The website is a fact about the publisher, so it belongs in a publishers table." },
      { ask: "Why not add an index to every column, to be safe?", answer: "Every new or changed row has to update every index, and they take up space. You'd pay all day for questions nobody asks." },
    ],
  },
  {
    id: "read-6",
    stage: "sql-d",
    title: "Breaking big questions into small ones",
    intro: "Hard SQL is rarely hard because of the words. It's hard because the question is really three questions wearing one coat.",
    sections: [
      {
        heading: "Find the hidden question",
        blocks: [
          "\"Which drinks cost more than average?\" You can't answer it until you know the average. So first ask that, and then use the answer. In SQL, you can put the first question in brackets inside the second.",
          { sql: "SELECT name, price\nFROM drinks\nWHERE price > (SELECT AVG(price) FROM drinks)\nORDER BY price, name;", result: g("result", ["name", "price"], [["Cappuccino", 4], ["Latte", 4], ["Iced latte", 4.5], ["Mocha", 4.5]]) },
          "The average is 3.625. You never had to type it, and tomorrow, when the menu changes, the query is still right.",
        ],
      },
      {
        heading: "Give your steps names",
        blocks: [
          "Questions inside questions inside questions become a puzzle to read. `WITH` lets you write the steps in order and give each one a name, like a recipe that says \"make the dough\" before it says \"bake the bread\".",
          { sql: "WITH totals AS (\n  SELECT order_id, SUM(quantity * price_paid) AS total\n  FROM order_items\n  GROUP BY order_id\n)\nSELECT order_id, total\nFROM totals\nWHERE total > 10\nORDER BY total DESC;", result: g("result", ["order_id", "total"], [[110, 13], [115, 12], [106, 11], [102, 10.5]]) },
          "The best thing about it is that you can check each step by itself. Run the first part alone and look at it. If that's right and the final answer is wrong, you know where to look.",
        ],
      },
      {
        heading: "Sometimes you only need yes or no",
        blocks: [
          "\"Which customers ordered in May?\" You don't care how many times. If you join customers to orders, someone with three orders appears three times, and you have to clean up. `EXISTS` asks just what you mean: is there at least one?",
          { sql: "SELECT c.name\nFROM customers AS c\nWHERE EXISTS (\n  SELECT 1 FROM orders AS o\n  WHERE o.customer_id = c.id\n    AND o.ordered_on >= '2026-05-01'\n)\nORDER BY c.id;", result: g("result", ["name"], [["Sam"], ["Priya"], ["Mei"], ["Priya"]]) },
          "Priya appears twice here, and that's correct: they're two different customers with the same name. It's a good reminder of why we use ids.",
        ],
      },
      {
        heading: "Dates have edges",
        blocks: [
          "For \"everything in April\", ask for dates from the 1st of April up to, but not including, the 1st of May. Don't ask for \"up to the 30th\". If the column also stores a time, half past nine on the evening of the 30th comes after \"the 30th\", and it quietly disappears.",
          { note: "When you're stuck, write the steps as comments in plain words first. If you can't explain a step in words, the SQL won't help." },
        ],
      },
    ],
    check: [
      { ask: "\"The average number of orders per customer.\" What are the steps?", answer: "First count the orders for each customer. Then take the average of those counts. That's two steps, so a `WITH` fits well." },
      { ask: "When is EXISTS better than a join?", answer: "When you only want to know whether a match exists. It can't repeat rows, so there's nothing to clean up afterwards." },
    ],
  },
  {
    id: "read-7",
    stage: "sql-e",
    title: "The tools professionals reach for",
    intro: "Rankings, running totals, safe changes and speed. You won't need them every day, but when you do, nothing else will do.",
    sections: [
      {
        heading: "Look at your neighbors",
        blocks: [
          "`GROUP BY` squashes a pile into one row. Often you want to keep the rows and still know something about the pile: my rank in the class, my share of the total. A **window function** lets each row look around at its neighbors without disappearing.",
          { sql: "SELECT kind, name, price,\n       RANK() OVER (\n         PARTITION BY kind\n         ORDER BY price DESC\n       ) AS place\nFROM drinks\nWHERE kind <> 'coffee'\nORDER BY kind, place;", result: g("result", ["kind", "name", "price", "place"], [["cold", "Iced latte", 4.5, 1], ["cold", "Lemonade", 3, 2], ["tea", "Chai", 3.5, 1], ["tea", "Green tea", 2.5, 2]]) },
          "`PARTITION BY` says who your neighbors are, and `ORDER BY` says how they line up. With the same idea you can add up a running total, or compare each day with the day before.",
        ],
      },
      {
        heading: "Climb a tree",
        blocks: [
          "Some data is a chain: a person has a manager, who has a manager. Folders hold folders. You don't know how deep it goes, so you can't write a fixed number of joins. A **recursive query** says where to start and how to take one step, and it keeps stepping until there's nowhere left to go.",
        ],
      },
      {
        heading: "Change data as if it were someone's money",
        blocks: [
          "Reading can't hurt anyone. Changing can. `UPDATE drinks SET price = 5` without a `WHERE` changes the entire menu, and the database won't ask if you're sure. So first write a `SELECT` with the same `WHERE`, look at the rows, and only then change them.",
          "When several changes belong together, wrap them in a **transaction**. Moving money means taking it from one account and adding it to another. If the power fails in between, you want both or neither, never half.",
          { build: "BEGIN;\nUPDATE accounts SET balance = balance - 20 WHERE id = 1;\nUPDATE accounts SET balance = balance + 20 WHERE id = 2;\nCOMMIT;" },
        ],
      },
      {
        heading: "Ask before you speed things up",
        blocks: [
          "If a query is slow, don't guess. Ask the database for its plan with `EXPLAIN`. It tells you if it's reading a whole table or jumping straight to the rows. Often one index fixes it. And sometimes the query wraps a column in a function, so the index can't be used, and a small rewrite is all you need.",
          { note: "Clever SQL impresses people for a minute. Clear SQL helps them for years. If two queries are equally right, keep the one a tired colleague would understand." },
        ],
      },
    ],
    check: [
      { ask: "You want each customer's latest order, with all its details. Why isn't GROUP BY enough?", answer: "It can give you the latest date, but it squashes away the rest of the row. Number each customer's orders from the newest with a window function, and keep number 1." },
      { ask: "What does a transaction promise?", answer: "Either all its changes happen, or none of them do." },
    ],
  },
  {
    id: "read-10",
    stage: "sql-f",
    title: "Taking care of a living database",
    intro: "Asking questions is half of SQL. The other half is looking after data that people depend on, while they're using it.",
    sections: [
      {
        heading: "Give good questions a name",
        blocks: [
          "If three people write the same join, you'll soon have three slightly different answers. Save the good one as a **view**. It's a query with a name, and everybody uses it like a table.",
          { build: "CREATE VIEW order_totals AS\nSELECT order_id, SUM(quantity * price_paid) AS total\nFROM order_items\nGROUP BY order_id;" },
          "A view keeps no copy of the data, so it can't go out of date. It's also a polite way to hide things: let people see a view without phone numbers, and keep the real table to yourself.",
        ],
      },
      {
        heading: "Decide what happens to the children",
        blocks: [
          "An order belongs to a customer. If the customer is deleted, there are three choices: refuse, delete the orders as well, or keep them with no owner. Each is right somewhere. A shopping cart can vanish with its customer. A paid order shouldn't, because the money was real.",
          "The database refuses unless you say otherwise. Be glad about that. It's far easier to loosen a rule later than to bring back ten thousand orders.",
        ],
      },
      {
        heading: "Let the database remember",
        blocks: [
          "\"Who changed this price, and when?\" If you only store today's price, nobody can say. A **trigger** can write a line of history each time a price changes, whoever changes it and from wherever.",
          "But triggers work out of sight. Someone changes one row, and something else happens that they didn't ask for. Use a few, write them down, and tell your colleagues.",
        ],
      },
      {
        heading: "Never trust what people type",
        blocks: [
          "Suppose your website puts whatever a visitor types straight into a query. Most people type a name. One person types a piece of SQL, and suddenly your query says something you never wrote.",
          { sql: "SELECT COUNT(*) AS rows_shown\nFROM customers\nWHERE name = 'x' OR '1' = '1';", result: g("result", ["rows_shown"], [[8]]) },
          "Every customer, from one search box. The cure is old and simple: send the text separately from the SQL, as a **parameter**. Then the database treats it as text, however odd it looks. If you remember one thing about security from this site, make it this.",
          { note: "Before any big change: make a backup, try it on a copy, and know how you'd undo it. If you can't answer the last one, you're not ready to press Run." },
        ],
      },
    ],
    check: [
      { ask: "A view shows last month's numbers perfectly. New orders come in. Do you need to update the view?", answer: "No. It runs its query again each time, so it always shows the latest data." },
      { ask: "Should deleting a customer cascade to their invoices?", answer: "Almost certainly not. Invoices are records of real money, and you may have to keep them by law. Refuse the delete, or remove the private details instead." },
    ],
  },
  {
    id: "read-8",
    stage: "design-3",
    title: "A second model, just for questions",
    intro: "Everything so far was about running the shop. Now somebody wants to understand it. That calls for a different kind of model, and some of the old rules relax.",
    sections: [
      {
        heading: "Two jobs that don't mix",
        blocks: [
          "The till does thousands of tiny jobs a day: save this order, look up that customer. A report does one huge job: read three years of sales. Run them on the same database and the report slows the till, with a queue out of the door.",
          "So many companies copy their data, usually on a schedule, into a second database made for reading. It's called a **data warehouse**. Nobody rings up a coffee there, so you're free to arrange it for one purpose: easy questions.",
        ],
      },
      {
        heading: "The most important sentence",
        blocks: [
          "Before you draw anything, finish this sentence: **\"one row is one …\"**. One day? One order? One drink on one order? It's called the **grain**, and it decides what you can ever find out.",
          "Choose the finest detail you have. You can always add small things together, but if you only kept the daily totals, no query in the world can tell you which drink sold best.",
        ],
      },
      {
        heading: "Draw a star",
        blocks: [
          "Put the events in the middle: each sale, with its numbers. Around it, put a table for each way people like to slice them: which drink, which customer, which day, which shop. Drawn on paper, it looks like a star.",
          { table: g("sales (the fact table)", ["date id", "drink id", "customer id", "quantity", "amount"], [[401, 1, 1, 2, "$8"], [401, 2, 2, 1, "$3.50"]]) },
          { table: g("drinks (a dimension)", ["id", "name", "kind"], [[1, "Latte", "coffee"], [2, "Chai", "tea"]]) },
          "In the drinks table, the word \"coffee\" repeats on many rows. In the shop's own database, you'd split it out. Here you let it be. The data is loaded by one careful process, not typed by twenty busy people, so the copies don't drift apart, and everyone's query gets one join shorter.",
        ],
      },
      {
        heading: "The past should stay put",
        blocks: [
          "Priya moves from Hilltop to Riverside. If you just overwrite the city, last year's sales move too, and Hilltop's results change behind everyone's back. Instead, keep the old row with its dates and add a new one. Old sales point to the old row, and new sales point to the new one.",
          "It's not always worth it. For a corrected spelling, overwrite. For a city, ask the people who read the report: should the past change as well?",
        ],
      },
      {
        heading: "Store parts, not percentages",
        blocks: [
          "Amounts and quantities can be added up in any direction. Averages and percentages can't: the average of a $3 order with one drink and a $45 order with nine is not the average price of a drink. Store the parts, and divide at the very end.",
          { note: "If two reports disagree, look for two lists of the same thing. One shared customers table and one shared calendar prevent a surprising number of arguments." },
        ],
      },
    ],
    check: [
      { ask: "Your sales table has one row per day. Someone asks for the busiest hour. What now?", answer: "You can't answer it from that table, because the hours were added together. You need a finer grain, like one row for each order with its time." },
      { ask: "Why is repeating a kind of drink fine in a warehouse, but not at the till?", answer: "The warehouse is filled by one process and mostly read, so the copies stay the same. At the till, many people change data by hand." },
    ],
  },
  {
    id: "read-11",
    stage: "sql-g",
    title: "The questions companies really ask",
    intro: "At work, nobody asks you for a window function. They ask if things are getting better. This chapter turns questions like that into SQL.",
    sections: [
      {
        heading: "\"Is it going up?\"",
        blocks: [
          "Sales on one day tell you about the weather. To see a direction, smooth things out: for each day, take the average of that day and a few before it. That's a **moving average**, and it's one line in a window function.",
          "Pick the length with care. For a shop with quiet Mondays and busy Saturdays, use seven days, so each average holds one of each.",
        ],
      },
      {
        heading: "\"What matters most?\"",
        blocks: [
          "Totals become useful next to each other. Latte made $36. Is that a lot? As a share of everything sold, you can tell at once.",
          { sql: "WITH sold AS (\n  SELECT drink_id, SUM(quantity * price_paid) AS money\n  FROM order_items\n  GROUP BY drink_id\n)\nSELECT drink_id, money,\n       ROUND(100.0 * money / SUM(money) OVER (), 1) AS percent\nFROM sold\nORDER BY money DESC\nLIMIT 3;", result: g("result", ["drink_id", "money", "percent"], [[2, 36, 32.7], [4, 18, 16.4], [3, 12.5, 11.4]]) },
          "One drink out of eight brings in a third of the money. That's a sentence a manager can use.",
        ],
      },
      {
        heading: "\"Are people coming back?\"",
        blocks: [
          "Ten new customers a week sounds wonderful, until you notice that nobody comes twice. So put people in groups by when they first came, and follow each group. Of the five customers who first ordered in April, three ordered again in May. That's a **cohort**, and the share that returns is **retention**.",
          "Be careful with small groups. Three out of five is 60 percent, but one more customer would change it a lot. Always show the count beside the percentage.",
        ],
      },
      {
        heading: "\"Why don't these numbers match?\"",
        blocks: [
          "You'll hear this one more than any other. In my list of usual suspects, duplicates come first. Someone signed up twice, once with a capital letter and once with a space at the end.",
          { sql: "SELECT COUNT(DISTINCT email) AS looks_like,\n       COUNT(DISTINCT LOWER(TRIM(email))) AS really\nFROM newsletter;", result: g("result", ["looks_like", "really"], [[6, 4]]) },
          "Next come joins that repeat rows, then missing values that quietly drop out, and then two people meaning different things by \"customer\". Work through them in that order and you'll usually find it before lunch.",
          { note: "Give the answer first, then the number, then the warning: \"Yes, people come back. Three out of five April customers did. It's a small group, so let's look again next month.\"" },
        ],
      },
    ],
    check: [
      { ask: "Sales are up 20 percent, but fewer customers return. Is the business healthy?", answer: "Maybe not. New customers can hide the ones who leave. Look at each starting group and see how many come back." },
      { ask: "Why clean emails before counting people?", answer: "A database sees 'MEI@example.com' and 'mei@example.com' as different text, so one person counts as two." },
    ],
  },
  {
    id: "read-9",
    stage: "design-4",
    title: "The part that isn't about tables",
    intro: "By now you know the tools. What separates a professional is mostly listening, judgment, and the courage to ask simple questions.",
    sections: [
      {
        heading: "Ask what they'll do with it",
        blocks: [
          "\"We need a dashboard of our best customers.\" It's tempting to start drawing. But what does best mean? Spent the most? Came most often? This year, or ever? Do refunds count?",
          "The most useful question is: **what will you do differently once you see it?** If they'll send the top fifty a birthday drink, you know what to build, how fresh it has to be, and when it's finished. If the answer is \"nothing, really\", you've saved everyone a month.",
          "Then ask for one real example with a real number. \"Priya spent $312 last year.\" Now you have a test.",
        ],
      },
      {
        heading: "Every choice costs something",
        blocks: [
          "Beginners look for the right design. Professionals look for the right trade. Keeping each fact once makes changes safe and reading slower. Storing a copy makes reading fast and gives you something to keep in step. Neither is wrong.",
          "What matters is that you chose. If you store a total on the drink, you should be able to say why, what updates it, and how you'd rebuild it if it went wrong. If you can't answer those three, you have an accident waiting, not a trade-off.",
        ],
      },
      {
        heading: "Behind each row is a person",
        blocks: [
          "Phone numbers, birthdays and addresses are easy to collect and hard to look after. Before you store one, ask if you need it. A report about age groups doesn't need birthdays. Keep private details in one place, open to the few who need them, so that when someone asks to be deleted, you know where to look.",
          "There are laws about this, and they differ between countries. Find out which ones apply to you before you launch, not after.",
        ],
      },
      {
        heading: "Names are for the next person",
        blocks: [
          "Two years from now, someone will open your table and see a column called `amt2`. That someone may well be you. Use whole words. Say what's inside: `total_with_tax`, `ordered_on`, `is_refunded`. Then write one plain sentence about each column, and keep it next to the model.",
        ],
      },
      {
        heading: "How to look at someone else's design",
        blocks: [
          "Don't start with what's wrong. Start with a story: \"Asha joins a third class. Where does it go?\" Walk through it together. The gap shows itself, and nobody has to defend anything.",
          {
            list: [
              "What does one row mean, in each table?",
              "Is any fact written in two places? On purpose?",
              "What happens when something changes, is missing, or is deleted?",
              "Which question can't this answer yet? Does it matter?",
            ],
          },
          "Use the same four on your own work, preferably the day after you finish it.",
          { note: "You learn this by doing it. Pick something real, such as your bills, a club, or your film collection, and model it this week. Then change your mind about it. That's the job." },
        ],
      },
    ],
    check: [
      { ask: "Someone asks for \"all the customer data, just in case\". What do you say?", answer: "Ask what they want to find out or decide. Then give them what answers it, and leave out private details that it doesn't need." },
      { ask: "When is it fine to store the same fact twice?", answer: "When you measured a real need, you know what keeps the copies the same, and you can rebuild the copy from the original." },
    ],
  },
];

const words = (b: Block): string => {
  if (typeof b === "string") return b;
  if ("list" in b) return b.list.join(" ");
  if ("note" in b) return b.note;
  if ("table" in b) return b.table.rows.flat().join(" ");
  return "sql" in b ? b.sql : b.build;
};

/** Minutes to read a chapter, at an easy 200 words a minute. */
export const minutes = (c: Chapter) =>
  Math.max(1, Math.round([c.intro, ...c.sections.flatMap((s) => s.blocks.map(words)), ...c.check.map((q) => q.ask + " " + q.answer)].join(" ").split(/\s+/).length / 200));

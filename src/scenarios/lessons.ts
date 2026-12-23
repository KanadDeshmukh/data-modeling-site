// Design levels 2 to 4. Each lesson is a story and one or more decisions.
// The learner picks an option and sees how it holds up. Exactly one option passes every test.

export type Grid = { title: string; columns: string[]; rows: (string | number)[][] };
export type Result = [ok: boolean, detail: string];
export type Option = { text: string; results: Result[]; /** Tables to show for this option. */ tables?: Grid[] };
export type Decision = {
  title: string;
  ask: string;
  tables: Grid[];
  /** What each option is tested against. */
  tests: string[];
  options: Option[];
  /** Shown once the learner finds the option that works. */
  why: string;
};
export type Scenario = {
  id: number;
  title: string;
  problem: string;
  story: string[];
  decisions: Decision[];
  quiz?: { ask: string; options: { text: string; reply: string; right?: boolean }[] };
  word: { word: string; meaning: string };
  /** The idea to take away. */
  end: string;
  /** The same design written as SQL, for the curious. */
  sql?: string;
};

const g = (title: string, columns: string[], rows: (string | number)[][]): Grid => ({ title, columns, rows });

export const LEVEL_2: Scenario[] = [
  {
    id: 8,
    title: "One value in each cell",
    problem: "A drink is \"vegan, iced, new\", all in one cell.",
    story: ["I started adding labels to drinks. I typed them all into one cell, with commas.", "Then someone asked for every vegan drink, and I had to read the whole list."],
    decisions: [
      {
        title: "Where should the labels go?",
        ask: "A drink can have any number of labels. Pick a design.",
        tables: [g("drinks", ["id", "name", "labels"], [[1, "Chai", "vegan"], [2, "Iced latte", "iced, new"], [3, "Lemonade", "vegan, iced, new"]])],
        tests: ["Find every vegan drink", "Give a drink a fourth label", "Take \"new\" off every drink"],
        options: [
          { text: "Keep the list in one cell", results: [[false, "You search inside text, and \"not vegan\" would match too."], [true, "It fits, in an even longer cell."], [false, "You edit the text of each drink by hand."]] },
          {
            text: "Add columns: label 1, label 2, label 3",
            tables: [g("drinks", ["id", "name", "label 1", "label 2", "label 3"], [[1, "Chai", "vegan", "", ""], [2, "Iced latte", "iced", "new", ""], [3, "Lemonade", "vegan", "iced", "new"]])],
            results: [[false, "You check three columns every time."], [false, "There's no label 4."], [false, "It could be in any of the three."]],
          },
          {
            text: "Make a table with one row per label",
            tables: [g("drinks", ["id", "name"], [[1, "Chai"], [2, "Iced latte"], [3, "Lemonade"]]), g("drink labels", ["drink id", "label"], [[1, "vegan"], [2, "iced"], [2, "new"], [3, "vegan"], [3, "iced"], [3, "new"]])],
            results: [[true, "Keep the rows where label is vegan."], [true, "Add one row."], [true, "Delete the rows where label is new."]],
          },
        ],
        why: "One value in each cell means the database can search, count and check it. A list in a cell is only text.",
      },
    ],
    quiz: {
      ask: "Which of these breaks the one-value rule?",
      options: [
        { text: "A full name in one cell", reply: "It depends on what you need, but a name is usually used as one thing. That's fine." },
        { text: "Three phone numbers in one cell", reply: "Yes! Each number is a value of its own.", right: true },
        { text: "A date in one cell", reply: "That's fine. A date is one value, and databases know how to take it apart." },
      ],
    },
    word: { word: "First normal form", meaning: "Every cell holds one value, and there are no repeating columns like label 1, label 2." },
    end: "When you see commas inside a cell, or column names ending in 1, 2, 3, a table is hiding in there.",
    sql: `CREATE TABLE drink_labels (
  drink_id INTEGER REFERENCES drinks(id),
  label TEXT NOT NULL,
  PRIMARY KEY (drink_id, label)
);

SELECT drink_id
FROM drink_labels
WHERE label = 'vegan';`,
  },
  {
    id: 9,
    title: "The whole key",
    problem: "Order items keep copying the drink's name.",
    story: ["In order items, the key has two parts: the order and the drink. Only together do they name one row.", "I also put the drink's name in there, so I can read it easily."],
    decisions: [
      {
        title: "Where does the drink's name belong?",
        ask: "Ask yourself: does it depend on the order and the drink, or only on the drink?",
        tables: [g("order items", ["order", "drink id", "drink name", "quantity"], [[201, 2, "Latte", 1], [201, 6, "Chai", 2], [202, 2, "Latte", 3], [203, 2, "Late", 1]])],
        tests: ["Rename a drink", "Add a drink nobody has ordered yet", "Read a receipt with drink names"],
        options: [
          {
            text: "In drinks",
            tables: [g("order items", ["order", "drink id", "quantity"], [[201, 2, 1], [201, 6, 2], [202, 2, 3], [203, 2, 1]]), g("drinks", ["id", "name"], [[2, "Latte"], [6, "Chai"]])],
            results: [[true, "You edit 1 row."], [true, "It gets its own row in drinks."], [true, "You join the two tables."]],
          },
          { text: "Leave it in order items", results: [[false, "You edit every order that has it. One already says \"Late\"."], [false, "No order means no row to write it in."], [true, "It's right there."]] },
          {
            text: "In orders",
            tables: [g("orders", ["order", "drink name"], [[201, "Latte, Chai?"], [202, "Latte"], [203, "Late"]]), g("order items", ["order", "drink id", "quantity"], [[201, 2, 1], [201, 6, 2], [202, 2, 3], [203, 2, 1]])],
            results: [[false, "You edit every order that has it."], [false, "No order means no row to write it in."], [false, "Order 201 has two drinks and only one cell."]],
          },
        ],
        why: "Quantity depends on both parts of the key. The name depends only on the drink, so it belongs where the drink is the whole key.",
      },
    ],
    quiz: {
      ask: "The key is student and class. Which column depends on both?",
      options: [
        { text: "The student's birthday", reply: "That depends only on the student." },
        { text: "The class's room", reply: "That depends only on the class." },
        { text: "The student's grade in that class", reply: "Yes! You need to know both to find the grade.", right: true },
      ],
    },
    word: { word: "Second normal form", meaning: "When a key has several parts, every other column depends on all of them, not just one." },
    end: "Look out for this in tables whose key has two or more parts, like the middle table of a many-to-many link.",
    sql: `CREATE TABLE order_items (
  order_id INTEGER REFERENCES orders(id),
  drink_id INTEGER REFERENCES drinks(id),
  quantity INTEGER NOT NULL,
  PRIMARY KEY (order_id, drink_id)
);`,
  },
  {
    id: 10,
    title: "A fact about a fact",
    problem: "The delivery fee is copied onto every customer in a city.",
    story: ["We deliver now! The fee depends on the city, so I wrote it next to each customer.", "Hilltop's fee went up today. Guess how many rows I have to change."],
    decisions: [
      {
        title: "Where should the fee live?",
        ask: "The customer decides the city, and the city decides the fee.",
        tables: [g("customers", ["id", "name", "city", "delivery fee"], [[1, "Sam", "Riverside", "$2"], [2, "Priya", "Hilltop", "$3"], [3, "Mei", "Riverside", "$2"], [5, "Aisha", "Hilltop", "$3"]])],
        tests: ["Hilltop's fee goes up", "Set a fee for a city with no customers yet", "Priya moves to Riverside"],
        options: [
          { text: "Keep it on each customer", results: [[false, "You edit every Hilltop customer."], [false, "There's no row to write it in."], [false, "You must remember to change her fee as well."]] },
          {
            text: "Put it on each order",
            tables: [g("orders", ["order", "customer id", "city", "fee"], [[301, 2, "Hilltop", "$3"], [302, 1, "Riverside", "$2"], [303, 5, "Hilltop", "$3"]])],
            results: [[false, "Somebody types the new fee on every order."], [false, "There's no row to write it in."], [true, "Her next order gets the other fee."]],
          },
          {
            text: "Make a cities table",
            tables: [g("customers", ["id", "name", "city id"], [[1, "Sam", 1], [2, "Priya", 2], [3, "Mei", 1], [5, "Aisha", 2]]), g("cities", ["id", "name", "delivery fee"], [[1, "Riverside", "$2"], [2, "Hilltop", "$3"], [3, "Old Town", "$2"]])],
            results: [[true, "You edit 1 row."], [true, "Old Town gets its own row."], [true, "You change her city, and the fee follows."]],
          },
        ],
        why: "The fee is a fact about the city, so the city deserves its own table. The fee a customer really paid still goes on the order, as you learned in lesson 6.",
      },
    ],
    quiz: {
      ask: "Books has: title, publisher, publisher's website. Which column should move out?",
      options: [
        { text: "Title", reply: "The title is a fact about the book. It stays." },
        { text: "Publisher's website", reply: "Yes! It's a fact about the publisher. Make a publishers table.", right: true },
        { text: "None of them", reply: "Imagine the website changes. How many books would you edit?" },
      ],
    },
    word: { word: "Third normal form", meaning: "Every column is a fact about the key, and not a fact about some other column." },
    end: "A famous way to remember it: every fact depends on the key, the whole key, and nothing but the key.",
    sql: `CREATE TABLE cities (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  delivery_fee REAL NOT NULL
);
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  city_id INTEGER REFERENCES cities(id)
);`,
  },
  {
    id: 11,
    title: "Rules that say no",
    problem: "Someone saved a latte that costs minus four dollars.",
    story: ["This morning a latte cost −$4. We paid people to drink it!", "The app has a check for that, but the price came in from a spreadsheet, and that skipped the app."],
    decisions: [
      {
        title: "Where should the rule live?",
        ask: "Prices must be above zero. Who should check?",
        tables: [g("drinks", ["id", "name", "price"], [[1, "Espresso", "$3"], [2, "Latte", "−$4"], [2, "Mocha", ""], [4, "Chai", "$3.50"]])],
        tests: ["Someone types it into the app", "Someone imports a spreadsheet", "A second app is built next year"],
        options: [
          { text: "The app checks it", results: [[true, "The app says no."], [false, "The import never goes through the app."], [false, "They have to remember to add the check again."]] },
          { text: "The database checks it", tables: [g("drinks", ["id", "name", "price"], [[1, "Espresso", "$3"], [2, "Latte", "$4"], [3, "Mocha", "$4.50"], [4, "Chai", "$3.50"]]), g("rules on drinks", ["column", "rule"], [["id", "primary key"], ["name", "required, no repeats"], ["price", "required, above 0"]])], results: [[true, "The database says no."], [true, "The database says no."], [true, "The database says no."]] },
          { text: "Clean up mistakes every Friday", results: [[false, "It's wrong until Friday."], [false, "It's wrong until Friday."], [false, "Two apps, twice the mistakes."]] },
        ],
        why: "Everything passes through the database, so a rule there always holds. Checks in the app are still nice, because they can explain the problem kindly.",
      },
    ],
    quiz: {
      ask: "Every customer needs their own email address. Which rule is that?",
      options: [
        { text: "Required (NOT NULL)", reply: "That stops empty emails, but two people could still share one." },
        { text: "No repeats (UNIQUE)", reply: "Yes! Add NOT NULL as well if everyone must have one.", right: true },
        { text: "A CHECK that it has an @", reply: "That's useful, but it doesn't stop repeats." },
      ],
    },
    word: { word: "Data integrity", meaning: "Being able to trust that the data is complete and makes sense, because rules protect it." },
    end: "Write the rules down as part of your design: what's required, what can't repeat, and which values make sense.",
    sql: `CREATE TABLE drinks (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  price REAL NOT NULL CHECK (price > 0)
);`,
  },
  {
    id: 12,
    title: "Unknown, or none?",
    problem: "Three customers share the phone number 000.",
    story: ["Some people don't want to give a phone number. The form insisted, so my staff typed 000.", "Now the text message service has called 000 about forty times."],
    decisions: [
      {
        title: "What should we store?",
        ask: "Phone numbers must not repeat, and some people don't have one.",
        tables: [g("customers", ["id", "name", "phone"], [[1, "Sam", "555-0118"], [6, "Jun", "000"], [8, "Omar", "000"], [9, "Ana", "N/A"]])],
        tests: ["Count customers who have a phone", "Two customers have no phone", "Text everyone who has a phone"],
        options: [
          { text: "Leave it empty (NULL)", tables: [g("customers", ["id", "name", "phone"], [[1, "Sam", "555-0118"], [6, "Jun", "NULL"], [8, "Omar", "NULL"], [9, "Ana", "NULL"]])], results: [[true, "Empty ones aren't counted."], [true, "Most databases allow several empty rows, even with a no-repeats rule."], [true, "Empty ones are easy to skip."]] },
          { text: "Type 000", results: [[false, "000 counts as a phone."], [false, "The second 000 is a repeat, so it's refused."], [false, "Somebody texts 000."]] },
          { text: "Type N/A", results: [[false, "N/A counts as a phone."], [false, "The second N/A is a repeat, so it's refused."], [false, "You must remember to skip N/A, n/a and none."]] },
        ],
        why: "NULL says honestly that there's no value here. Made-up values look real, and sooner or later somebody believes them.",
      },
    ],
    quiz: {
      ask: "Which column should be required?",
      options: [
        { text: "The date an order was made", reply: "Yes! Every order happened on some day. If it's missing, something went wrong.", right: true },
        { text: "The date an order was refunded", reply: "Most orders are never refunded, so this must be allowed to be empty." },
        { text: "A customer's middle name", reply: "Lots of people don't have one." },
      ],
    },
    word: { word: "Optional column", meaning: "A column that's allowed to be empty. Decide for each column whether empty makes sense." },
    end: "For each column, ask: can this really be missing? If not, make it required.",
    sql: `CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL, -- required
  phone TEXT UNIQUE   -- can be empty
);

SELECT COUNT(phone) FROM customers;`,
  },
  {
    id: 13,
    title: "Finding things fast",
    problem: "Looking up one customer's orders takes ten seconds.",
    story: ["The shop got famous! We have ten million orders now.", "When Priya asks about her orders, the database reads all ten million to find hers."],
    decisions: [
      {
        title: "How do we make it quick?",
        ask: "Staff look up orders by customer all day. New orders come in every second.",
        tables: [g("orders (10 million rows)", ["order", "customer id", "date", "note"], [[1, 8841, "2 Jan", ""], [2, 17, "2 Jan", "no sugar"], [3, 5120, "2 Jan", ""], ["…", "…", "…", "…"]])],
        tests: ["Find one customer's orders", "Save a new order", "Disk space stays sensible"],
        options: [
          { text: "Leave it alone", results: [[false, "It reads 10 million rows."], [true, "It writes one row."], [true, "Nothing extra is stored."]] },
          { text: "Add an index to every column", results: [[true, "It jumps right to them."], [false, "Every new order updates every index."], [false, "The indexes can take more room than the data."]] },
          { text: "Add an index on customer id", tables: [g("index on customer id", ["customer id", "find it in orders"], [[17, "2, 90412, 731118"], [18, "55, 6120"], [19, "8"]]), g("orders (10 million rows)", ["order", "customer id", "date"], [[1, 8841, "2 Jan"], [2, 17, "2 Jan"], [3, 5120, "2 Jan"]])], results: [[true, "It jumps right to them."], [true, "One small extra step."], [true, "One index, for a question you really ask."]] },
        ],
        why: "An index is a sorted list that says where to look. It speeds up reading and slows down writing a little, so add one for each question you ask a lot.",
      },
    ],
    quiz: {
      ask: "Which is the best reason to add an index?",
      options: [
        { text: "The table has a lot of columns", reply: "That alone isn't a reason. What do people search for?" },
        { text: "People often search by that column, and the table is big", reply: "Yes! You need both: a common question and lots of rows.", right: true },
        { text: "It might be useful one day", reply: "Every index costs a little on every write. Wait until you need it." },
      ],
    },
    word: { word: "Index", meaning: "A sorted list the database keeps, so it can jump to rows instead of reading them all." },
    end: "Design the tables to be correct first. Then add indexes for the questions people ask.",
    sql: `CREATE INDEX orders_by_customer
ON orders(customer_id);`,
  },
  {
    id: 14,
    title: "Change it while it's open",
    problem: "We need to rename a column while the shop is running.",
    story: ["I want to split the name column into first name and last name.", "But the till, the website and the delivery app all use name, all day long."],
    decisions: [
      {
        title: "How do we make the change?",
        ask: "The apps get updated one by one, over a week.",
        tables: [g("customers", ["id", "name"], [[1, "Sam Ortiz"], [2, "Priya Nair"], [3, "Mei Tan"]])],
        tests: ["Apps that aren't updated keep working", "The shop stays open", "You can go back if it goes wrong"],
        options: [
          { text: "Rename and split it right now", results: [[false, "They ask for name and crash."], [true, "Well, it's open. Nothing works, though."], [false, "The old column is gone."]] },
          { text: "Add new columns, move over slowly, then remove the old one", tables: [g("customers", ["id", "name (old)", "first name", "last name"], [[1, "Sam Ortiz", "Sam", "Ortiz"], [2, "Priya Nair", "Priya", "Nair"], [3, "Mei Tan", "Mei", "Tan"]])], results: [[true, "The old column is there until the last app has moved."], [true, "Nobody notices a thing."], [true, "Until the last step, the old column is still there."]] },
          { text: "Close the shop for a day", results: [[false, "Every app must be ready on the same day."], [false, "No coffee today."], [true, "If you made a backup first."]] },
        ],
        why: "Add, copy, switch, and only then remove. While both exist, the apps must fill in both. It's slower, and each step is safe.",
      },
    ],
    quiz: {
      ask: "Which change is safe to make straight away?",
      options: [
        { text: "Delete a column nobody seems to use", reply: "Seems to? Check first, because there's no easy way back." },
        { text: "Add a new optional column", reply: "Yes! The old apps don't notice it.", right: true },
        { text: "Make an optional column required", reply: "Any row where it's empty breaks the rule. Fill those in first." },
      ],
    },
    word: { word: "Migration", meaning: "A planned change to a live database, made in small steps that you can check." },
    end: "Real designs are never finished. Professionals change them in small, safe steps.",
    sql: `-- 1. Add
ALTER TABLE customers ADD COLUMN first_name TEXT;
ALTER TABLE customers ADD COLUMN last_name TEXT;

-- 2. Copy, and move the apps one by one

-- 3. Remove, when nobody uses it
ALTER TABLE customers DROP COLUMN name;`,
  },
];

export const LEVEL_3: Scenario[] = [
  {
    id: 15,
    title: "Reports slow the shop",
    problem: "A sales report made the till freeze at lunchtime.",
    story: ["I ran a report on three years of sales at noon. The till froze, and so did the queue.", "The till needs tiny, quick answers. A report reads millions of rows."],
    decisions: [
      {
        title: "Where should reports run?",
        ask: "Pick a home for big questions.",
        tables: [g("two kinds of work", ["", "the till", "a report"], [["rows touched", "a few", "millions"], ["how often", "every second", "a few times a day"], ["mostly", "writes", "reads"]])],
        tests: ["The till stays quick", "Compare three years of sales", "Everyone gets the same numbers"],
        options: [
          { text: "On the shop's own database", results: [[false, "Big reports slow it down."], [true, "All the data is there."], [true, "There is one place to look."]] },
          { text: "Everyone keeps a spreadsheet", results: [[true, "The till isn't touched."], [false, "Three years don't fit in it."], [false, "Five people, five different totals."]] },
          { text: "In a second database made for reports", tables: [g("shop database", ["made for"], [["saving orders quickly"]]), g("copied every night", ["step"], [["1. collect"], ["2. clean"], ["3. load"]]), g("report database", ["made for"], [["reading a lot at once"]])], results: [[true, "Reports run somewhere else."], [true, "It keeps years of history."], [true, "One cleaned copy for everyone."]] },
        ],
        why: "The two jobs pull a design in opposite directions. Give each its own database, and copy the data across on a schedule.",
      },
    ],
    quiz: {
      ask: "Which question belongs in the report database?",
      options: [
        { text: "Is order 5120 paid?", reply: "That's one row, right now. Ask the shop database." },
        { text: "Which drink grew the most this year?", reply: "Yes! It reads a lot of history.", right: true },
        { text: "What is Mei's phone number?", reply: "That's one quick lookup for the shop database." },
      ],
    },
    word: { word: "Data warehouse", meaning: "A separate database made for reports, filled with cleaned copies of data from other systems." },
    end: "You may hear the names OLTP, for running the business, and OLAP, for studying it.",
  },
  {
    id: 16,
    title: "What is one row?",
    problem: "The report has sales per day. Now they want them per drink.",
    story: ["I built a sales table with one row for each day. Everyone loved it for a week.", "Then they asked which drink sells best, and my table had already added everything up."],
    decisions: [
      {
        title: "What should one row mean?",
        ask: "Decide this before you choose any columns.",
        tables: [g("sales", ["date", "total"], [["1 Apr", "$13.50"], ["2 Apr", "$2.50"], ["3 Apr", "$12.50"]])],
        tests: ["Sales for each month", "The best-selling drink", "How many drinks people buy at once"],
        options: [
          { text: "One day", results: [[true, "Add up the days."], [false, "The drinks are already mixed together."], [false, "The orders are already mixed together."]] },
          { text: "One drink on one order", tables: [g("sales", ["date", "order", "drink", "quantity", "amount"], [["1 Apr", 101, "Espresso", 1, "$3"], ["1 Apr", 102, "Latte", 2, "$8"], ["1 Apr", 102, "Green tea", 1, "$2.50"], ["2 Apr", 103, "Green tea", 1, "$2.50"]])], results: [[true, "Add up the rows of each month."], [true, "Add up the rows of each drink."], [true, "Add up the quantity of each order."]] },
          { text: "One order", tables: [g("sales", ["date", "order", "drinks", "amount"], [["1 Apr", 101, 1, "$3"], ["1 Apr", 102, 3, "$10.50"], ["2 Apr", 103, 1, "$2.50"]])], results: [[true, "Add up the orders."], [false, "An order can mix drinks."], [true, "It's in the drinks column."]] },
        ],
        why: "Start with the smallest detail you have. You can always add small things up, but you can never split a total apart again.",
      },
    ],
    quiz: {
      ask: "A gym table has one row for each member for each month. What can't it tell you?",
      options: [
        { text: "How many members there were in May", reply: "It can. Count the rows for May." },
        { text: "The busiest hour of the day", reply: "Right! For that you need one row for each visit.", right: true },
        { text: "Who has been a member longest", reply: "It can. Count the months for each member." },
      ],
    },
    word: { word: "Grain", meaning: "What one row of a table means. For example: one drink on one order." },
    end: "Say it out loud as one sentence: \"One row is one …\". If you can't finish it, the design isn't ready.",
    sql: `SELECT drink, SUM(amount) AS money
FROM sales
GROUP BY drink
ORDER BY money DESC;`,
  },
  {
    id: 17,
    title: "The star",
    problem: "Every report needs nine joins.",
    story: ["The shop's tables are nicely split up, just as you taught me.", "But for a simple report, people have to join nine of them. Most give up and ask me."],
    decisions: [
      {
        title: "What shape is best for reports?",
        ask: "People want sales by drink, by city, by weekday, and by anything else they think of.",
        tables: [g("a simple report needs", ["table"], [["orders"], ["order items"], ["drinks"], ["kinds"], ["customers"], ["cities"], ["regions"], ["shops"], ["staff"]])],
        tests: ["Sales by any detail", "Easy to understand", "Rename a kind of drink"],
        options: [
          { text: "Keep all nine tables", results: [[true, "It's possible, with many joins."], [false, "Only experts dare to use it."], [true, "You edit 1 row."]] },
          {
            text: "One table of events, with a table for each \"by what?\"",
            tables: [g("drinks", ["id", "name", "kind"], [[1, "Latte", "coffee"], [2, "Chai", "tea"]]), g("sales", ["date id", "drink id", "customer id", "quantity", "amount"], [[401, 1, 1, 2, "$8"], [401, 2, 2, 1, "$3.50"], [402, 1, 2, 1, "$4"]]), g("customers", ["id", "name", "city", "region"], [[1, "Sam", "Riverside", "North"], [2, "Priya", "Hilltop", "South"]]), g("dates", ["id", "date", "weekday", "month"], [[401, "1 Apr", "Wed", "Apr"], [402, "2 Apr", "Thu", "Apr"]])],
            results: [[true, "One join for each detail."], [true, "Events in the middle, details around it."], [true, "You edit the few drinks of that kind."]],
          },
          { text: "One giant table with everything", tables: [g("everything", ["date", "weekday", "drink", "kind", "customer", "city", "amount"], [["1 Apr", "Wed", "Latte", "coffee", "Sam", "Riverside", "$8"], ["1 Apr", "Wed", "Chai", "tea", "Priya", "Hilltop", "$3.50"]])], results: [[true, "No joins at all."], [true, "It's all in one place."], [false, "You rewrite every sale of that kind."]] },
        ],
        why: "The table in the middle holds what happened, with numbers. The tables around it describe who, what, where and when. A little repetition there is fine, because reports only read.",
      },
    ],
    quiz: {
      ask: "Which belongs in the middle table, with the events?",
      options: [
        { text: "The quantity sold", reply: "Yes! It's a number about one event.", right: true },
        { text: "The drink's kind", reply: "That describes a drink, so it goes in the drinks table." },
        { text: "The customer's city", reply: "That describes a customer, so it goes in the customers table." },
      ],
    },
    word: { word: "Star schema", meaning: "A fact table of events in the middle, with dimension tables around it that describe who, what, where and when." },
    end: "The middle one is the fact table, and the ones around it are dimension tables. Draw it, and it looks like a star.",
    sql: `SELECT d.kind, t.month,
       SUM(s.amount) AS money
FROM sales AS s
JOIN drinks AS d ON d.id = s.drink_id
JOIN dates AS t ON t.id = s.date_id
GROUP BY d.kind, t.month;`,
  },
  {
    id: 18,
    title: "Priya moves house",
    problem: "Priya moved, and last year's sales moved with her.",
    story: ["Priya moved from Hilltop to Riverside, so I updated her city.", "Now the report says Hilltop sold less last year than it really did!"],
    decisions: [
      {
        title: "How do we remember where she lived?",
        ask: "Sales should count for the city she lived in at the time.",
        tables: [g("customers", ["id", "name", "city"], [[2, "Priya", "Riverside"]]), g("sales", ["date", "customer id", "amount"], [["Apr 2025", 2, "$10"], ["Apr 2026", 2, "$13"]])],
        tests: ["Last year's Hilltop sales stay right", "New sales count for Riverside", "She moves a third time"],
        options: [
          { text: "Just change the city", results: [[false, "All her old sales jump to Riverside."], [true, "Her city is Riverside now."], [false, "History changes again."]] },
          { text: "Add a \"previous city\" column", tables: [g("customers", ["id", "name", "city", "previous city"], [[2, "Priya", "Riverside", "Hilltop"]]), g("sales", ["date", "customer id", "amount"], [["Apr 2025", 2, "$10"], ["Apr 2026", 2, "$13"]])], results: [[false, "You can see she moved, but not when."], [true, "Her city is Riverside now."], [false, "There's only room for one old city."]] },
          { text: "Add a new row for her, with dates", tables: [g("customers", ["row id", "customer", "city", "from", "until"], [[21, "Priya", "Hilltop", "Jan 2025", "Jan 2026"], [58, "Priya", "Riverside", "Jan 2026", "now"]]), g("sales", ["date", "customer row id", "amount"], [["Apr 2025", 21, "$10"], ["Apr 2026", 58, "$13"]])], results: [[true, "They point to her Hilltop row."], [true, "They point to her Riverside row."], [true, "Add one more row."]] },
        ],
        why: "Each version of Priya gets its own row and its own id. A sale points to the version that was true on that day.",
      },
    ],
    quiz: {
      ask: "Someone fixes a typo in a customer's name. What should happen?",
      options: [
        { text: "Add a new version with dates", reply: "She was never really called \"Pirya\". There's no history worth keeping." },
        { text: "Just correct it", reply: "Yes! A mistake isn't history. Change it everywhere.", right: true },
      ],
    },
    word: { word: "Slowly changing dimension", meaning: "A way to handle details that change now and then. \"Type 1\" overwrites them, and \"type 2\" adds a new row with dates." },
    end: "For each detail, ask the people who use the report: should the past change too?",
    sql: `SELECT c.city, SUM(s.amount) AS money
FROM sales AS s
JOIN customers AS c
  ON c.row_id = s.customer_row_id
GROUP BY c.city;`,
  },
  {
    id: 19,
    title: "Numbers you can't add up",
    problem: "The average of the averages is wrong.",
    story: ["I stored the average price of each order. Then I averaged those to get the month.", "The number was wrong, and it took me a day to see why."],
    decisions: [
      {
        title: "Which numbers should we store?",
        ask: "Order A has 1 drink for $3. Order B has 9 drinks for $45.",
        tables: [g("orders", ["order", "drinks", "amount"], [["A", 1, "$3"], ["B", 9, "$45"]])],
        tests: ["Average price per drink for the month", "Total sales by city", "Total sales by year"],
        options: [
          { text: "The quantity and the amount", tables: [g("sales", ["order", "quantity", "amount"], [["A", 1, "$3"], ["B", 9, "$45"], ["all", 10, "$48"]])], results: [[true, "$48 for 10 drinks is $4.80. Correct!"], [true, "Add up the amounts."], [true, "Add up the amounts."]] },
          { text: "The average price of each order", tables: [g("sales", ["order", "average price"], [["A", "$3"], ["B", "$5"], ["all", "$4?"]])], results: [[false, "It gives $4, but the real answer is $4.80."], [false, "Adding averages means nothing."], [false, "Adding averages means nothing."]] },
          { text: "The running total so far", tables: [g("sales", ["order", "total so far"], [["A", "$3"], ["B", "$48"]])], results: [[false, "It doesn't say how many drinks."], [false, "Adding it up counts order A twice."], [false, "Adding it up counts order A twice."]] },
        ],
        why: "Store the plain parts, and work out averages and percentages at the end. Parts can be added up in any direction.",
      },
    ],
    quiz: {
      ask: "Which number can you safely add up over all the days of a month?",
      options: [
        { text: "Cups sold each day", reply: "Yes! Each cup is counted once.", right: true },
        { text: "Bags of coffee in the storeroom each night", reply: "The same bag would be counted every night." },
        { text: "The share of orders with a cookie", reply: "Percentages don't add up. Store the two counts instead." },
      ],
    },
    word: { word: "Additive measure", meaning: "A number you can add up across anything, like an amount or a quantity. Averages and balances are not." },
    end: "Before you store a number, try adding two rows together. Does the answer mean anything?",
    sql: `SELECT SUM(amount) / SUM(quantity)
       AS average_price
FROM sales;`,
  },
  {
    id: 20,
    title: "Same customer, two apps",
    problem: "The shop and the delivery app each have their own Priya.",
    story: ["The shop's till says customer 2. The delivery app says user D-77. They're the same person!", "Marketing asked how much she spends in total, and nobody can say."],
    decisions: [
      {
        title: "How do we bring them together?",
        ask: "Both apps will keep their own ids.",
        tables: [g("shop customers", ["id", "name", "email"], [[2, "Priya Nair", "priya@example.com"], [7, "Priya Shah", "shah@example.com"]]), g("delivery users", ["user", "name", "email"], [["D-77", "P. Nair", "priya@example.com"], ["D-80", "Priya", "shah@example.com"]])],
        tests: ["Total spent by one person", "Two people with the same name", "A third app joins next year"],
        options: [
          { text: "Match them by name in each report", results: [[false, "\"Priya Nair\" and \"P. Nair\" don't match."], [false, "Two Priyas become one."], [false, "Every report must be changed."]] },
          { text: "Make two customer tables in the reports", results: [[false, "You add it up by hand, every time."], [true, "They stay apart."], [false, "Now there are three."]] },
          { text: "One shared customers table that knows every app's id", tables: [g("customers", ["id", "name", "shop id", "delivery id"], [[1, "Priya Nair", 2, "D-77"], [2, "Priya Shah", 7, "D-80"]]), g("shop sales", ["customer id", "amount"], [[1, "$44"], [2, "$7"]]), g("delivery sales", ["customer id", "amount"], [[1, "$26"]])], results: [[true, "$44 and $26 share one customer id."], [true, "They're matched once, carefully, and each has an id."], [true, "Add its ids to the same table."]] },
        ],
        why: "Do the matching once, with care, in one place. Then every report uses the same customer, so their numbers agree.",
      },
    ],
    quiz: {
      ask: "What else is worth sharing between all reports?",
      options: [
        { text: "A table of dates, with weekday, month and holidays", reply: "Yes! Then everyone means the same thing by \"last quarter\".", right: true },
        { text: "The list of orders from one till", reply: "Those are events from one place. Share the tables that describe things." },
      ],
    },
    word: { word: "Conformed dimension", meaning: "One describing table, like customers or dates, that many reports share so their numbers agree." },
    end: "When two reports disagree, the cause is often two different lists of the same thing.",
    sql: `SELECT c.name, SUM(all_sales.amount) AS total
FROM customers AS c
JOIN (
  SELECT customer_id, amount FROM shop_sales
  UNION ALL
  SELECT customer_id, amount FROM delivery_sales
) AS all_sales ON all_sales.customer_id = c.id
GROUP BY c.id, c.name;`,
  },
];

export const LEVEL_4: Scenario[] = [
  {
    id: 21,
    title: "Ask before you draw",
    problem: "\"I need a dashboard for our best customers.\" Best how?",
    story: ["My new manager wants a dashboard of our best customers by Friday.", "I started drawing tables right away, and then I noticed I didn't know what \"best\" means."],
    decisions: [
      {
        title: "What do you do first?",
        ask: "You have one short meeting.",
        tables: [g("the request", ["what they said"], [["a dashboard"], ["our best customers"], ["by Friday"]])],
        tests: ["You know what \"best\" means", "You know what one row is", "You'll know if it helped"],
        options: [
          { text: "Copy every table you have, to be safe", results: [[false, "More data, same question."], [false, "Which of the forty tables?"], [false, "Nobody said what it's for."]] },
          { text: "Ask what they'll decide with it, and for an example", tables: [g("what you learned", ["question", "answer"], [["What will you decide?", "who gets a free birthday drink"], ["What does best mean?", "spent the most in 12 months"], ["Do refunds count?", "no"], ["Show me one example", "Priya, $312"], ["How fresh?", "once a month is fine"]])], results: [[true, "Spent the most in 12 months, without refunds."], [true, "One row is one customer in one month."], [true, "You can check it against Priya's $312."]] },
          { text: "Ask which colors and charts they like", results: [[false, "Blue. But best how?"], [false, "A chart isn't a table."], [false, "It'll look nice. Will it be right?"]] },
        ],
        why: "People ask for a thing, but they need a decision. Find the decision and one real example, and the tables almost draw themselves.",
      },
    ],
    quiz: {
      ask: "Which is the most useful follow-up question?",
      options: [
        { text: "\"Do you want customers or users?\"", reply: "Good to agree on words, but it doesn't say what it's for." },
        { text: "\"What would you do differently after seeing it?\"", reply: "Yes! If the answer is \"nothing\", you may not need to build it.", right: true },
        { text: "\"Which database should I use?\"", reply: "That's your job, not theirs." },
      ],
    },
    word: { word: "Requirement", meaning: "What the design must be able to do, in the words of the people who'll use it." },
    end: "Write down the questions your model must answer. Later, they become your tests.",
  },
  {
    id: 22,
    title: "Join it, or copy it?",
    problem: "Every page view averages forty thousand ratings.",
    story: ["Each drink's page shows its average rating. It's opened a thousand times a minute.", "Each time, the database reads every rating again. It's correct, and it's slow."],
    decisions: [
      {
        title: "Where should the average come from?",
        ask: "New ratings arrive a few times an hour.",
        tables: [g("ratings", ["drink id", "stars"], [[2, 5], [2, 4], [2, 5], ["…", "…"]]), g("drinks", ["id", "name"], [[2, "Latte"]])],
        tests: ["The page opens quickly", "The number stays right", "You can rebuild it if it breaks"],
        options: [
          { text: "Work it out on every visit", results: [[false, "It reads forty thousand rows each time."], [true, "It's always fresh."], [true, "There's nothing to rebuild."]] },
          { text: "Type the average into drinks once", tables: [g("drinks", ["id", "name", "average"], [[2, "Latte", 4.7]])], results: [[true, "It reads one row."], [false, "It's old after the next rating."], [true, "Work it out again from the ratings."]] },
          { text: "Store the count and total, and update them with each rating", tables: [g("ratings", ["drink id", "stars"], [[2, 5], [2, 4], [2, 5]]), g("drinks", ["id", "name", "ratings", "total stars"], [[2, "Latte", 40000, 188000]])], results: [[true, "It reads one row."], [true, "Both change in the same transaction."], [true, "Count the ratings again."]] },
        ],
        why: "Breaking the one-place rule is fine when you do it on purpose. Keep the original, know what updates the copy, and be able to rebuild it.",
      },
    ],
    quiz: {
      ask: "When is it a good idea to store a copy?",
      options: [
        { text: "When joins look complicated", reply: "Joins are what databases are good at. Measure first." },
        { text: "When you measured a slow, frequent read, and you know how the copy stays fresh", reply: "Yes! You need both halves.", right: true },
        { text: "Always, because it's faster", reply: "Every copy can go wrong. Remember lesson 1?" },
      ],
    },
    word: { word: "Denormalization", meaning: "Storing a fact twice on purpose, to make reading faster, with a plan to keep the copies the same." },
    end: "Start normalized. Copy later, and only when you've measured a real problem.",
    sql: `BEGIN;
INSERT INTO ratings (drink_id, stars) VALUES (2, 5);
UPDATE drinks
SET ratings = ratings + 1,
    total_stars = total_stars + 5
WHERE id = 2;
COMMIT;`,
  },
  {
    id: 23,
    title: "Private things",
    problem: "The interns can see everyone's phone number.",
    story: ["I copied customers into the report database, with names, phones and birthdays.", "Thirty people can open those reports, and only two of them ever need to call a customer."],
    decisions: [
      {
        title: "What should the reports hold?",
        ask: "Reports need city and age group. Support staff need phone numbers.",
        tables: [g("customers in reports", ["id", "name", "phone", "birthday", "city"], [[2, "Priya Nair", "555-0177", "4 May 1994", "Hilltop"]])],
        tests: ["Reports by age and city work", "Only support sees phone numbers", "Priya asks to be deleted"],
        options: [
          { text: "Copy it all, and hide the columns on the dashboard", results: [[true, "All the details are there."], [false, "Anyone who opens the table can see them."], [false, "Her details are in every copy."]] },
          { text: "Keep private details in one protected table", tables: [g("customers in reports", ["id", "age group", "city"], [[2, "30 to 39", "Hilltop"]]), g("customer contacts (support only)", ["id", "name", "phone", "birthday"], [[2, "Priya Nair", "555-0177", "4 May 1994"]])], results: [[true, "The age group is enough."], [true, "Only support can open that table."], [true, "You delete 1 row there. Check whether what's left could still point to her."]] },
          { text: "Don't store any of it", results: [[false, "There's no city or age."], [false, "Support can't call anyone."], [true, "There's nothing to delete."]] },
        ],
        why: "Collect only what you need, keep it in one place, and give access only to people who need it. It also makes the law easier to follow, and you should check which laws apply to you.",
      },
    ],
    quiz: {
      ask: "A report needs to know if customers are adults. What should it store?",
      options: [
        { text: "Their full birthday", reply: "That's more than the report needs." },
        { text: "Yes or no: is an adult", reply: "Yes! It answers the question and gives away the least.", right: true },
        { text: "A photo of their ID", reply: "Please don't!" },
      ],
    },
    word: { word: "Personal data", meaning: "Anything that can point to a real person, such as a name, phone or email. Store as little as you can." },
    end: "The safest private detail is the one you never collected.",
  },
  {
    id: 24,
    title: "Names people understand",
    problem: "What does cust_dt_2 mean? Nobody remembers.",
    story: ["I opened a table I made two years ago. It has columns called flag, cust_dt_2 and amt.", "Is amt before or after tax? I made it, and even I don't know."],
    decisions: [
      {
        title: "How should we name things?",
        ask: "New people join the team every month.",
        tables: [g("tbl_ord", ["id", "cust_dt_2", "flag", "amt"], [[1, "2026-04-01", 1, 10.5], [2, "2026-04-02", 0, 2.5]])],
        tests: ["A new person can guess the meaning", "Queries stay easy to write", "Everyone agrees what the money means"],
        options: [
          { text: "Clear names, plus a short description of each column", tables: [g("orders", ["id", "ordered_on", "is_paid", "total_with_tax"], [[1, "2026-04-01", "yes", 10.5], [2, "2026-04-02", "no", 2.5]]), g("descriptions", ["column", "meaning"], [["ordered_on", "day the order was made, shop's time zone"], ["is_paid", "yes once the money has arrived"], ["total_with_tax", "in dollars, after discounts"]])], results: [[true, "is_paid says it all."], [true, "They're short enough to type."], [true, "It's in the name and in the description."]] },
          { text: "Keep the short codes, and explain them when asked", results: [[false, "Is flag 1 good or bad?"], [true, "They're quick to type."], [false, "It depends on who you ask."]] },
          { text: "Put everything in the name", tables: [g("orders", ["the_total_amount_in_dollars_after_discounts_with_tax"], [[10.5], [2.5]])], results: [[true, "It really does say everything."], [false, "Nobody wants to type that."], [true, "It's in the name."]] },
        ],
        why: "Your model is read far more often than it's written. Pick one style, such as always ending dates in _on, and stick to it everywhere.",
      },
    ],
    quiz: {
      ask: "Which is the best name for a yes-or-no column about refunds?",
      options: [
        { text: "refund", reply: "Is it the amount, the date, or yes or no?" },
        { text: "is_refunded", reply: "Yes! It can only be true or false.", right: true },
        { text: "status2", reply: "Status of what? And where's status1?" },
      ],
    },
    word: { word: "Data dictionary", meaning: "A list of every table and column with a plain description of what it means." },
    end: "If you have to explain a name twice, change the name.",
  },
  {
    id: 25,
    title: "Review a friend's model",
    problem: "A gym owner wants your honest opinion.",
    story: ["My friend runs a gym and designed their own tables. They'd like you to take a look.", "Good reviewers don't say \"this is wrong\". They show what will go wrong, and suggest a fix."],
    decisions: [
      {
        title: "First, the classes",
        ask: "Members sign up for classes. What would you suggest?",
        tables: [g("members", ["id", "name", "class 1", "class 2", "trainer phone"], [[1, "Asha", "Yoga", "Boxing", "555-0101"], [2, "Ben", "Yoga", "", "555-0101"], [3, "Chloe", "Boxing", "Spin", "555-0102"]])],
        tests: ["Asha joins a third class", "List everyone in yoga", "Remember when they joined the class"],
        options: [
          { text: "Add class 3, class 4 and class 5", results: [[true, "Until she wants a sixth."], [false, "You search five columns."], [false, "That needs five more date columns."]] },
          { text: "Put a member list in each class", tables: [g("classes", ["id", "name", "members"], [[1, "Yoga", "Asha, Ben"], [2, "Boxing", "Asha, Chloe"]])], results: [[true, "The text gets longer."], [true, "It's all in one cell."], [false, "There's nowhere to put a date for each person."]] },
          { text: "Add a table of sign-ups", tables: [g("members", ["id", "name"], [[1, "Asha"], [2, "Ben"], [3, "Chloe"]]), g("sign-ups", ["member id", "class id", "joined on"], [[1, 1, "3 May"], [1, 2, "9 May"], [2, 1, "3 May"], [3, 2, "4 May"], [3, 3, "7 May"]]), g("classes", ["id", "name"], [[1, "Yoga"], [2, "Boxing"], [3, "Spin"]])], results: [[true, "Add one row."], [true, "Keep the rows for that class."], [true, "The date sits on the sign-up."]] },
        ],
        why: "It's many-to-many: members take many classes, and classes have many members. You've seen this one before.",
      },
      {
        title: "Next, the trainer's phone",
        ask: "Each class has one trainer. Where does the phone number go?",
        tables: [g("members", ["id", "name", "trainer phone"], [[1, "Asha", "555-0101"], [2, "Ben", "555-0101"], [3, "Chloe", "555-0102"]]), g("classes", ["id", "name"], [[1, "Yoga"], [2, "Boxing"], [3, "Spin"]])],
        tests: ["A trainer changes their number", "One trainer runs two classes", "A new trainer has no class yet"],
        options: [
          { text: "In a trainers table that classes point to", tables: [g("trainers", ["id", "name", "phone"], [[1, "Kim", "555-0101"], [2, "Ola", "555-0102"], [3, "Raj", "555-0103"]]), g("classes", ["id", "name", "trainer id"], [[1, "Yoga", 1], [2, "Boxing", 2], [3, "Spin", 2]])], results: [[true, "You edit 1 row."], [true, "Both classes point to the same row."], [true, "Raj has a row already."]] },
          { text: "Leave it with the members", results: [[false, "You edit every member they teach."], [false, "It doesn't say who runs what."], [false, "There's nowhere to write it."]] },
          { text: "On each class", tables: [g("classes", ["id", "name", "trainer phone"], [[1, "Yoga", "555-0101"], [2, "Boxing", "555-0102"], [3, "Spin", "555-0102"]])], results: [[false, "Ola teaches two classes, so you edit 2 rows."], [false, "The number is written twice."], [false, "There's nowhere to write it."]] },
        ],
        why: "The phone is a fact about the trainer, and the trainer was missing from the model. The most useful thing a reviewer finds is often a missing table.",
      },
    ],
    word: { word: "Design review", meaning: "Reading someone's model with real situations in mind, and showing what would go wrong before it does." },
    end: "Test other people's designs the way you tested your own: \"What happens if …?\"",
    sql: `CREATE TABLE sign_ups (
  member_id INTEGER REFERENCES members(id),
  class_id INTEGER REFERENCES classes(id),
  joined_on TEXT NOT NULL,
  PRIMARY KEY (member_id, class_id)
);`,
  },
  {
    id: 26,
    title: "From a vague request",
    problem: "\"We rent bikes. I want to know what's going on.\"",
    story: ["This is it: the last project. A bike rental company hired us, and this is all they told us.", "\"People take a bike from one station and leave it at another. I want to know what's going on.\"", "You know everything you need. I'll just hold the coffee."],
    decisions: [
      {
        title: "What does one row mean?",
        ask: "They want to know busy hours, popular routes and which bikes need repair.",
        tables: [g("the request", ["they want to know"], [["the busiest hours"], ["the most popular routes"], ["which bikes are worn out"]])],
        tests: ["The busiest hours", "The most popular routes", "How far each bike has gone"],
        options: [
          { text: "One station on one day", results: [[false, "The hours are mixed together."], [false, "A route needs two stations."], [false, "The bikes are mixed together."]] },
          { text: "One bike", results: [[false, "A bike is used at many times."], [false, "A bike takes many routes."], [true, "It could store the total distance."]] },
          { text: "One trip", tables: [g("trips", ["id", "bike id", "started at", "ended at"], [[1, 14, "08:02", "08:19"], [2, 14, "08:40", "08:55"], [3, 9, "17:31", "17:58"]])], results: [[true, "Count the trips by starting hour."], [true, "Count the trips by where they start and end."], [true, "Add up the trips of each bike."]] },
        ],
        why: "The trip is the event that everything else is about. All three questions can be answered by counting or adding up trips.",
      },
      {
        title: "Two stations for each trip",
        ask: "Every trip starts somewhere and ends somewhere. How do you link them?",
        tables: [g("trips", ["id", "bike id"], [[1, 14], [2, 14], [3, 9]]), g("stations", ["id", "name"], [[1, "Park"], [2, "Harbor"], [3, "Market"]])],
        tests: ["Trips from Park to Harbor", "A trip that's still going on", "A station gets a new name"],
        options: [
          { text: "Write a route, like \"Park to Harbor\"", tables: [g("trips", ["id", "bike id", "route"], [[1, 14, "Park to Harbor"], [2, 14, "Harbor to Market"], [3, 9, "Park to ?"]])], results: [[true, "You search for that text."], [false, "You'd have to make up a text like \"Park to ?\"."], [false, "You edit every trip that used it."]] },
          { text: "Two foreign keys: start station and end station", tables: [g("trips", ["id", "bike id", "start station id", "end station id"], [[1, 14, 1, 2], [2, 14, 2, 3], [3, 9, 1, "NULL"]]), g("stations", ["id", "name"], [[1, "Park"], [2, "Harbor"], [3, "Market"]])], results: [[true, "Start is 1 and end is 2."], [true, "The end is empty until they arrive."], [true, "You edit 1 row."]] },
          { text: "One station id for each trip", tables: [g("trips", ["id", "bike id", "station id"], [[1, 14, 1], [2, 14, 2], [3, 9, 1]]), g("stations", ["id", "name"], [[1, "Park"], [2, "Harbor"], [3, "Market"]])], results: [[false, "You only know where it began."], [true, "The start is known."], [true, "You edit 1 row."]] },
        ],
        why: "One table can point to another twice, as long as each link has a clear name. The empty end also tells you which bikes are out right now.",
      },
      {
        title: "The price of a trip",
        ask: "Prices change every season, and they want to see money by month.",
        tables: [g("trips", ["id", "minutes"], [[1, 17], [2, 15], [3, 27]]), g("prices", ["season", "per minute"], [["spring", "$0.10"], ["summer", "$0.15"]])],
        tests: ["Last spring's income stays right", "Add up the income by month", "Explain a bill to a customer"],
        options: [
          { text: "Store the amount charged on each trip", tables: [g("trips", ["id", "minutes", "price per minute", "amount charged"], [[1, 17, "$0.10", "$1.70"], [2, 15, "$0.10", "$1.50"], [3, 27, "$0.15", "$4.05"]])], results: [[true, "It's a record of what happened."], [true, "Amounts can be added up."], [true, "27 minutes at $0.15 is $4.05."]] },
          { text: "Work it out from today's price", results: [[false, "Spring trips get summer prices."], [false, "It adds up, to the wrong number."], [false, "The bill changes every season."]] },
          { text: "Store the average price per month", tables: [g("months", ["month", "average"], [["April", "$1.60"], ["July", "$4.05"]])], results: [[true, "The average is fixed."], [false, "You can't get a total from an average."], [false, "One trip isn't in there."]] },
        ],
        why: "What someone paid is history, so store it. You used lesson 6 and lesson 19 in one go!",
      },
    ],
    word: { word: "Trade-off", meaning: "Giving up one good thing to get another. Professionals can say which one they chose, and why." },
    end: "You turned one vague sentence into a design you can explain. That's the job. Now find something real, and model it.",
    sql: `CREATE TABLE trips (
  id INTEGER PRIMARY KEY,
  bike_id INTEGER NOT NULL REFERENCES bikes(id),
  start_station_id INTEGER NOT NULL REFERENCES stations(id),
  end_station_id INTEGER REFERENCES stations(id),
  started_at TEXT NOT NULL,
  ended_at TEXT,
  amount_charged REAL
);`,
  },
];

export const SCENARIOS = [...LEVEL_2, ...LEVEL_3, ...LEVEL_4];

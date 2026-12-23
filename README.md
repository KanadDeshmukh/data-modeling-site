# Data modeling site

A free website that teaches data modeling and SQL, from beginner to professional. There are 74 lessons: 26 about design and 48 about SQL.

## Run it on your computer

Install [Node.js](https://nodejs.org) version 22 or newer, open a terminal in this folder, and run:

```sh
npm install
npm run dev
```

Then open the address it prints. The page updates by itself when you save a file.

## Where things are

| File | What it does |
| --- | --- |
| `src/course.ts` | The order of the whole course, and why each part comes when it does. |
| `src/scenarios/lessons.ts` | Design lessons 8 to 26. Only text and tables, so it's the easiest place to add a lesson. |
| `src/sql/lessons.ts` | The SQL lessons: the idea, an example, and tasks with answers and hints. |
| `src/sql/shop.sql.ts` | The coffee shop's database that the SQL lessons use. |
| `src/sql/engine.ts` | Runs a learner's SQL and compares it with the answer. |
| `src/reading/chapters.ts` | The chapters people can read like a book. |
| `src/sql/reference.ts` | Everything on the "All of SQL" page. |
| `src/lessons.ts` | Titles and words for design lessons 1 to 7. |
| `src/lesson1/` to `src/lesson7/` | Design lessons 1 to 7, each with its own screen code. |
| Files ending in `.test.ts` | Checks that every lesson can be solved and has the right answers. |
| `src/pages/Home.tsx` | The home page. |
| `src/components/` | Pieces the lessons share: Bean, a table card, the canvas, the page frame. |
| `src/storage.ts`, `src/progressLink.ts` | Remembers progress in the learner's browser, and packs it into a link for another device. |
| `src/pages/Practice.tsx` | Five quick questions about words the learner has met. |
| `src/styles.css` | Colors, fonts and layout. |

## How the SQL lessons work

SQL runs inside the visitor's own browser with [SQLite](https://sqlite.org), through [sql.js](https://github.com/sql-js/sql.js). There is no server. The database starts fresh on every run, so nobody can break it.

## Other commands

- `npm test` runs the checks on the lesson's rules.
- `npm run build` makes the finished website in `dist/`.

## Putting it online

The site is at <https://kanaddeshmukh.github.io/data-modeling-site/>. GitHub tests, builds and publishes every change to `main` by itself. You can also publish by hand: open the Actions tab, pick Site, then Run workflow.

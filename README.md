# Data modeling site

A website that teaches data modeling by letting people fix messy tables. Level 1, with seven lessons, is ready.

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
| `src/lessons.ts` | Lesson titles and the word list. The easiest file to change first. |
| `src/lesson1/` to `src/lesson7/` | One folder per lesson. `Lesson1.tsx` has the steps and what Bean says. |
| `src/lesson1/design.ts`, `src/lesson7/library.ts` | The rules that test a learner's design. No screen code. |
| Files ending in `.test.ts` | Checks that those rules are right. |
| `src/pages/Home.tsx` | The home page. |
| `src/components/` | Pieces every lesson shares: Bean, a table card, the canvas, the page frame. |
| `src/storage.ts` | Remembers progress in the learner's browser. |
| `src/styles.css` | Colors, fonts and layout. |

## Other commands

- `npm test` runs the checks on the lesson's rules.
- `npm run build` makes the finished website in `dist/`.
- `npm run build:single` packs the site into one HTML file for sharing a preview.

## Putting it online

The site is at <https://kanaddeshmukh.github.io/data-modeling-site/>. GitHub tests, builds and publishes every change to `main` by itself. You can also publish by hand: open the Actions tab, pick Site, then Run workflow.

# Data modeling site

A website that teaches data modeling by letting people fix messy tables. Lesson 1 is ready.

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
| `src/lesson1/data.ts` | The coffee shop's orders. The easiest file to change first. |
| `src/lesson1/design.ts` | The rules that test the learner's design. No screen code. |
| `src/lesson1/design.test.ts` | Checks that those rules are right. |
| `src/lesson1/Lesson1.tsx` | The steps of the lesson and what Bean says. |
| `src/components/` | Pieces other lessons can reuse: Bean, a table card, the canvas. |
| `src/styles.css` | Colors, fonts and layout. |

## Other commands

- `npm test` runs the checks on the lesson's rules.
- `npm run build` makes the finished website in `dist/`.
- `npm run build:single` packs the site into one HTML file for sharing a preview.

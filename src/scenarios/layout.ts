// Places a scenario's tables on the canvas and works out which ones are linked.
import type { CanvasLink, CanvasTable } from "../components/Canvas";
import { simpleTable } from "../shop";
import type { Grid } from "./lessons";

const GAP = 100;
const ROW_WIDTH = 900;

/** A rough width in pixels, so tables don't overlap before the browser has measured them. */
const widthOf = (g: Grid) =>
  Math.max(
    g.title.length * 10 + 40,
    g.columns.reduce((sum, c, i) => sum + Math.max(c.length, ...g.rows.map((r) => String(r[i]).length)) * 8.6 + 28, 0),
  );

export function place(grids: Grid[]): CanvasTable[] {
  let x = 0;
  let y = 0;
  let tallest = 0;
  return grids.map((g) => {
    const width = widthOf(g);
    if (x > 0 && x + width > ROW_WIDTH) {
      x = 0;
      y += tallest + 70;
      tallest = 0;
    }
    const table = { id: g.title, x, y, view: simpleTable(g.title, g.columns, g.rows) };
    x += width + GAP;
    tallest = Math.max(tallest, 90 + g.rows.length * 43);
    return table;
  });
}

/** "cities" becomes "city", "classes" becomes "class", "drinks (new)" becomes "drink". */
function singular(title: string) {
  const name = title.replace(/ (\(|in ).*/, "");
  if (name.endsWith("ies")) return name.slice(0, -3) + "y";
  if (name.endsWith("sses")) return name.slice(0, -2);
  return name.replace(/s$/, "");
}

/** A column called "trainer id" points to a table called "trainers". */
export function linksOf(grids: Grid[]): CanvasLink[] {
  return grids.flatMap((from) =>
    grids
      .filter((to) => {
        const one = singular(to.title);
        return to !== from && from.columns.some((c) => new RegExp(`(^| )${one}( row)? id$`).test(c));
      })
      .map((to) => ({ from: from.title, to: to.title, label: "", arrow: true })),
  );
}

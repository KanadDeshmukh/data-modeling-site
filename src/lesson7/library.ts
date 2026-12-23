// Lesson 7: the learner designs a library from a blank canvas.
// There is no single model answer in here. Each check asks "can your design do this?"
import type { Check } from "../components/Shell";

export type Entity = "book" | "author" | "copy" | "member" | "loan";
export type FactId = "title" | "year" | "author" | "barcode" | "member" | "phone" | "borrowed" | "returned";

export const FACTS: { id: FactId; text: string; about: Entity }[] = [
  { id: "title", text: "book title", about: "book" },
  { id: "member", text: "member name", about: "member" },
  { id: "borrowed", text: "date borrowed", about: "loan" },
  { id: "author", text: "author name", about: "author" },
  { id: "barcode", text: "barcode on the copy", about: "copy" },
  { id: "phone", text: "member phone", about: "member" },
  { id: "year", text: "year published", about: "book" },
  { id: "returned", text: "date returned", about: "loan" },
];

export type DesignTable = {
  id: string;
  name: string;
  facts: FactId[];
  /** Ids of the tables this one points to. Each row here points to one row there. */
  to: string[];
};

const LABEL: Record<Entity, string> = { book: "Book", author: "Author", copy: "Copy", member: "Member", loan: "Loan" };
const textOf = (id: FactId) => FACTS.find((f) => f.id === id)!.text;
const entityOf = (id: FactId) => FACTS.find((f) => f.id === id)!.about;

/** Find the one table that holds everything about an entity, or explain why there isn't one. */
function home(design: DesignTable[], entity: Entity): { table?: DesignTable; trouble: string } {
  const facts = FACTS.filter((f) => f.about === entity);
  const missing = facts.filter((f) => !design.some((t) => t.facts.includes(f.id)));
  if (missing.length) return { trouble: `Nowhere to write the ${missing.map((f) => f.text).join(" or ")}.` };
  const tables = design.filter((t) => t.facts.some((f) => entityOf(f) === entity));
  if (tables.length > 1) return { trouble: `${LABEL[entity]} facts are split between ${tables.map((t) => t.name).join(" and ")}.` };
  const stranger = tables[0].facts.find((f) => entityOf(f) !== entity);
  if (stranger) {
    return { trouble: `In ${tables[0].name}, ${facts[0].text} and ${textOf(stranger)} share a row, so one gets repeated or lost.` };
  }
  return { table: tables[0], trouble: "" };
}

export function checkLibrary(design: DesignTable[]): Check[] {
  const book = home(design, "book");
  const author = home(design, "author");
  const copy = home(design, "copy");
  const member = home(design, "member");
  const loan = home(design, "loan");
  const points = (a?: DesignTable, b?: DesignTable) => Boolean(a && b && a.to.includes(b.id));
  const result = (id: string, title: string, trouble: string, fine: string): Check => ({
    id,
    ok: !trouble,
    title,
    detail: trouble || fine,
  });

  // A member's details are written once.
  const memberTrouble = member.trouble;

  // Several copies of one book: each copy must point to its book.
  const copyTrouble =
    book.trouble ||
    copy.trouble ||
    (points(copy.table, book.table)
      ? ""
      : points(book.table, copy.table)
        ? "Each book points to one copy, so a second copy has nowhere to go."
        : "A barcode doesn't say which book it belongs to.");

  // Several authors per book, and several books per author: this needs a table in the middle.
  const middle = design.find(
    (t) => t.facts.length === 0 && points(t, book.table) && points(t, author.table),
  );
  const authorTrouble =
    book.trouble ||
    author.trouble ||
    (middle
      ? ""
      : points(book.table, author.table)
        ? "Each book points to one author, so the second author has nowhere to go."
        : points(author.table, book.table)
          ? "Each author points to one book, so they can never write another."
          : "Nothing says who wrote which book.");

  // Loans keep their history: each one points to its member and its copy.
  const loanTrouble =
    loan.trouble ||
    member.trouble ||
    copy.trouble ||
    (points(member.table, loan.table)
      ? "Each member points to one loan, so a second loan has nowhere to go."
      : points(copy.table, loan.table)
        ? "Each copy points to one loan, so its next loan has nowhere to go."
        : !points(loan.table, member.table)
          ? "A loan doesn't say who borrowed the book."
          : !points(loan.table, copy.table)
            ? "A loan doesn't say which copy was borrowed."
            : "");

  // Anything left over that the library doesn't need.
  let extraTrouble = "";
  if (memberTrouble || copyTrouble || authorTrouble || loanTrouble) extraTrouble = "Let's check this once the rest works.";
  else {
    const needed = new Set([
      `${copy.table!.id}>${book.table!.id}`,
      `${middle!.id}>${book.table!.id}`,
      `${middle!.id}>${author.table!.id}`,
      `${loan.table!.id}>${member.table!.id}`,
      `${loan.table!.id}>${copy.table!.id}`,
    ]);
    const used = new Set([book, author, copy, member, loan].map((h) => h.table!.id).concat(middle!.id));
    const nameOf = (id: string) => design.find((t) => t.id === id)!.name;
    const link = design.flatMap((t) => t.to.map((to) => [t.id, to])).find(([a, b]) => !needed.has(`${a}>${b}`));
    const table = design.find((t) => !used.has(t.id));
    if (table) extraTrouble = `The library works without the ${table.name} table.`;
    else if (link) extraTrouble = `The link from ${nameOf(link[0])} to ${nameOf(link[1])} isn't needed. You can already get there.`;
  }

  return [
    result("member", "A member changes their phone", memberTrouble, "You edit 1 row."),
    result("copies", "The library buys a second copy", copyTrouble, "You add 1 row, with its own barcode."),
    result("authors", "Two authors write a book together", authorTrouble, "One row for each author of the book."),
    result("loans", "Someone borrows the same book again", loanTrouble, "A new row, and the old loan is still there."),
    result("extra", "Nothing is left over", extraTrouble, "Every table and link has a job."),
  ];
}

export const GOOD_ANSWER: DesignTable[] = [
  { id: "t1", name: "authors", facts: ["author"], to: [] },
  { id: "t2", name: "book authors", facts: [], to: ["t1", "t3"] },
  { id: "t3", name: "books", facts: ["title", "year"], to: [] },
  { id: "t4", name: "members", facts: ["member", "phone"], to: [] },
  { id: "t5", name: "loans", facts: ["borrowed", "returned"], to: ["t4", "t6"] },
  { id: "t6", name: "copies", facts: ["barcode"], to: ["t3"] },
];

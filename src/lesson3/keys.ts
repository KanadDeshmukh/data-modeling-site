// Lesson 3: try different ways of telling customers apart.
import type { Check } from "../components/Shell";

export type Person = { id: number; name: string; phone: string };
export type Key = "name" | "id" | "phone" | "both";

export const PEOPLE: Person[] = [
  { id: 1, name: "Sam", phone: "555-0118" },
  { id: 2, name: "Priya", phone: "555-0177" },
  { id: 3, name: "Mei", phone: "555-0163" },
  { id: 4, name: "Priya", phone: "555-0190" },
];

export const keyOf = (p: Person, key: Key) => (key === "both" ? `${p.name} ${p.phone}` : String(p[key]));

const allDifferent = (people: Person[], key: Key) => new Set(people.map((p) => keyOf(p, key))).size === people.length;

export function checkKey(key: Key | null): Check[] {
  const titles = ["Two people have the same name", "Priya gets a new phone number", "Mei's brother shares her phone"];
  if (!key) return titles.map((title, i) => ({ id: String(i), ok: false, title, detail: "Pick something first." }));

  const sameName = allDifferent(PEOPLE, key);

  const before = PEOPLE[1];
  const after = { ...before, phone: "555-0101" };
  const stays = keyOf(before, key) === keyOf(after, key);

  const brother: Person = { id: 5, name: "Jun", phone: PEOPLE[2].phone };
  const sharedPhone = allDifferent([PEOPLE[2], brother], key);

  return [
    { id: "0", ok: sameName, title: titles[0], detail: sameName ? "We can still tell them apart." : "Both rows just say Priya." },
    {
      id: "1",
      ok: stays,
      title: titles[1],
      detail: stays ? "Her old orders still find her." : "Her old orders still use the old number, so they lose her.",
    },
    {
      id: "2",
      ok: sharedPhone,
      title: titles[2],
      detail: sharedPhone ? "We can still tell them apart." : "Two people, one number. Who is who?",
    },
  ];
}

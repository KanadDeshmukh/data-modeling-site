// Packs progress into a short piece of text for a link, like "d1-7.s1-3.p1~sql-4".
// d is a design lesson, s an SQL lesson and p an SQL practice. After "~" comes the lesson opened last.
import { ALL_LESSONS } from "./course";

const KINDS: [letter: string, prefix: string][] = [["d", "lesson-"], ["p", "sql-p"], ["s", "sql-"]];
const exists = (id: string) => ALL_LESSONS.some((l) => l.id === id);

export function pack(finished: string[], last: string | null): string {
  const parts = KINDS.map(([letter, prefix]) => {
    const numbers = finished
      .filter((id) => id.startsWith(prefix) && /^\d+$/.test(id.slice(prefix.length)))
      .map((id) => Number(id.slice(prefix.length)))
      .sort((a, b) => a - b);
    const runs: [number, number][] = [];
    for (const n of numbers) {
      const run = runs.at(-1);
      if (run && n === run[1] + 1) run[1] = n;
      else runs.push([n, n]);
    }
    return runs.map(([a, b]) => letter + (a === b ? a : `${a}-${b}`)).join(".");
  });
  return parts.filter(Boolean).join(".") + (last ? `~${last}` : "");
}

/** Read a link. Anything that isn't a real lesson is ignored. */
export function unpack(code: string): { finished: string[]; last: string | null } {
  const [list, last = ""] = code.split("~");
  const finished = list.split(".").flatMap((part) => {
    const match = /^([dps])(\d{1,3})(?:-(\d{1,3}))?$/.exec(part);
    if (!match) return [];
    const prefix = KINDS.find(([letter]) => letter === match[1])![1];
    const from = Number(match[2]);
    const to = Number(match[3] ?? from);
    return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => `${prefix}${from + i}`).filter(exists);
  });
  return { finished: [...new Set(finished)], last: exists(last) ? last : null };
}

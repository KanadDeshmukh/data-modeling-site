import type { ReactNode } from "react";

/** Small drawings, one for each part of the path and each page the home page points to. */
const DRAWINGS: Record<string, ReactNode> = {
  // Two linked tables
  "design-1": <><rect className="fill" x="4" y="7" width="17" height="17" rx="3" /><path d="M4 13h17M27 30h17M21 16c8 0 1 16 6 16" /><rect x="27" y="24" width="17" height="17" rx="3" /></>,
  // A magnifying glass
  "sql-a": <><circle className="fill" cx="20" cy="20" r="13" /><path d="M30 30l12 12" /><path className="on" d="M14 20h12M14 15h8" /></>,
  // Tally marks
  "sql-b": <><path className="wash" d="M5 9h38v30H5z" /><path className="on" d="M11 13v22M19 12v23M27 13v22M35 12v23M6 32L42 15" /></>,
  // Two overlapping circles
  "sql-c": <><circle cx="18" cy="24" r="13" /><circle cx="30" cy="24" r="13" /><path className="fill" d="M24 12.5a13 13 0 0 1 0 23a13 13 0 0 1 0-23z" /></>,
  // A checklist
  "design-2": <><rect className="fill" x="8" y="5" width="32" height="38" rx="4" /><path className="on" d="M14 16l3 3 5-6M27 16h7M14 30l3 3 5-6M27 30h7" /></>,
  // Stairs
  "sql-d": <><path className="fill" d="M5 42V32h12V22h12V12h14v30z" /><path d="M9 20l9-9M12 10h7v7" /></>,
  // A podium
  "sql-e": <><path className="fill" d="M17 42V16h14v26z" /><path d="M4 42V26h13M31 22h13v20M3 42h42" /><path className="on" d="M24 27v7" /></>,
  // A shield
  "sql-f": <><path className="fill" d="M24 4l16 6c0 16-4 27-16 34C12 37 8 26 8 10z" /><path className="on" d="M17 23l5 5 9-10" /></>,
  // A star
  "design-3": <path className="fill" d="M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2z" />,
  // A trend
  "sql-g": <><path className="wash" d="M6 34l10-10 8 6 17-18v28H6z" /><path d="M6 5v36h38M12 30l8-9 8 6 13-16M33 10l9 0 0 9" /></>,
  // A question in a speech bubble
  "design-4": <><path className="fill" d="M8 6h32a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H24l-9 9v-9H8a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z" /><path className="on" d="M19 16c0-7 11-6 10 0-.5 4-5 3-5 7M24 28v.2" /></>,
  // An open book
  book: <><path className="fill" d="M24 12C18 7 10 7 4 9v29c6-2 14-2 20 3 6-5 14-5 20-3V9c-6-2-14-2-20 3z" /><path className="on" d="M24 12v29M10 17c3-.6 6-.4 8 .6M10 25c3-.6 6-.4 8 .6M30 17.6c2-1 5-1.2 8-.6M30 25.6c2-1 5-1.2 8-.6" /></>,
  // Curly page with a prompt
  code: <><rect className="fill" x="4" y="8" width="40" height="32" rx="5" /><path className="on" d="M12 19l6 5-6 5M23 30h11" /></>,
  // Two cards
  cards: <><rect x="17" y="5" width="24" height="30" rx="4" transform="rotate(9 29 20)" /><rect className="fill" x="8" y="10" width="24" height="31" rx="4" /><path className="on" d="M15 22c0-6 10-5 9 0-.5 3-4 3-4 6M20 33v.2" /></>,
};

export function Drawing({ of }: { of: string }) {
  return (
    <svg className="drawing" viewBox="0 0 48 48" aria-hidden="true">{DRAWINGS[of]}</svg>
  );
}

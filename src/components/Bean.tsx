export type Mood = "happy" | "worried" | "proud";

/** Bean, the coffee cup who tells the story. */
export function Bean({ mood }: { mood: Mood }) {
  return (
    <svg className={`bean ${mood}`} viewBox="0 0 120 112" role="img" aria-label={`Bean the coffee cup looks ${mood}`}>
      <g className="steam" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
        <path d="M40 24c-5-6 5-9 0-16" />
        <path d="M58 24c-5-6 5-9 0-16" />
      </g>
      <path d="M88 48c22-5 25 27-3 27" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      <path className="cup" d="M12 35h76l-5 54c-1 8-6 12-14 12H31c-8 0-13-4-14-12z" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
      <path d="M15 37h70l-1 9H16z" fill="currentColor" />
      <g className="face" fill="currentColor">
        <ellipse cx="37" cy="64" rx="4" ry="5.5" />
        <ellipse cx="63" cy="64" rx="4" ry="5.5" />
      </g>
      <g className="face" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
        {mood === "worried" && <path d="M43 83q7-8 14 0M31 54l9-3M69 54l-9-3" />}
        {mood === "happy" && <path d="M42 77q8 8 16 0" />}
        {mood === "proud" && <path d="M39 76q11 16 22 0z" fill="currentColor" />}
      </g>
    </svg>
  );
}

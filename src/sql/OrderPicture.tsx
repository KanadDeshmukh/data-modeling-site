import { useState } from "react";

// customer_id of each of the shop's 15 orders. null is a walk-in.
const ORDERS = [1, 2, 3, 2, 4, 6, 1, 3, null, 2, 7, 1, 3, null, 2];

const STEPS = [
  { word: "FROM", code: "FROM orders", about: "Start with every order. Each box is one row, showing its customer_id. Joins happen here too." },
  { word: "WHERE", code: "WHERE customer_id IS NOT NULL", about: "Throw out single rows. The two walk-ins go." },
  { word: "GROUP BY", code: "GROUP BY customer_id", about: "Put rows with the same customer in one pile." },
  { word: "HAVING", code: "HAVING COUNT(*) >= 3", about: "Throw out whole piles. Small ones go." },
  { word: "SELECT", code: "SELECT customer_id, COUNT(*)", about: "Turn each pile into one row, with the columns you asked for." },
  { word: "ORDER BY", code: "ORDER BY COUNT(*) DESC", about: "Sort what's left. LIMIT comes last of all." },
];

/** Shows that a query isn't carried out in the order it's written. */
export function OrderPicture() {
  const [step, setStep] = useState(0);
  const rows = ORDERS.filter((c) => step < 1 || c !== null);
  let piles = step < 2 ? rows.map((c) => [c]) : [...new Set(rows)].map((c) => rows.filter((r) => r === c));
  if (step >= 3) piles = piles.filter((p) => p.length >= 3);
  if (step >= 5) piles = [...piles].sort((a, b) => b.length - a.length);
  return (
    <section className="picture" aria-label="The order a query runs in">
      <h2>What the database does first</h2>
      <ol className="chips">
        {STEPS.map((s, i) => (
          <li key={s.word}>
            <button aria-pressed={i === step} onClick={() => setStep(i)}>{i + 1}. {s.word}</button>
          </li>
        ))}
      </ol>
      <p><code>{STEPS[step].code}</code></p>
      <p aria-live="polite">{STEPS[step].about}</p>
      <div className="piles">
        {piles.map((pile, i) => (
          <span key={i} className={step >= 2 ? "pile" : ""}>
            {step >= 4 ? <i className="wide">{pile[0]} | {pile.length}</i> : pile.map((c, j) => <i key={j}>{c ?? "?"}</i>)}
          </span>
        ))}
      </div>
    </section>
  );
}

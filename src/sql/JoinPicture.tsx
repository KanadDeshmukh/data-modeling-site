import { useState } from "react";
import { TableCard } from "../components/TableCard";
import { simpleTable } from "../shop";

const CUSTOMERS: [number, string][] = [[1, "Sam"], [2, "Priya"], [5, "Aisha"]];
const ORDERS: [number, number | null][] = [[101, 1], [102, 2], [107, 1], [109, null]];

const KINDS = {
  JOIN: "Only pairs that match. Aisha and order 109 disappear.",
  "LEFT JOIN": "Every customer, even Aisha, who has no order.",
  "RIGHT JOIN": "Every order, even 109, which has no customer.",
  "FULL JOIN": "Everyone and everything, matched where possible.",
  "CROSS JOIN": "Every customer next to every order: 3 × 4 = 12 rows. You'll rarely want this.",
};
type Kind = keyof typeof KINDS;

function rowsFor(kind: Kind): string[][] {
  const row = (c?: [number, string], o?: [number, number | null]) => [c?.[1] ?? "NULL", String(o?.[0] ?? "NULL")];
  if (kind === "CROSS JOIN") return CUSTOMERS.flatMap((c) => ORDERS.map((o) => row(c, o)));
  const rows = CUSTOMERS.flatMap((c) => ORDERS.filter((o) => o[1] === c[0]).map((o) => row(c, o)));
  if (kind === "LEFT JOIN" || kind === "FULL JOIN") {
    rows.push(...CUSTOMERS.filter((c) => !ORDERS.some((o) => o[1] === c[0])).map((c) => row(c)));
  }
  if (kind === "RIGHT JOIN" || kind === "FULL JOIN") {
    rows.push(...ORDERS.filter((o) => !CUSTOMERS.some((c) => c[0] === o[1])).map((o) => row(undefined, o)));
  }
  return rows;
}

/** Two tiny tables and every way to join them. */
export function JoinPicture() {
  const [kind, setKind] = useState<Kind>("JOIN");
  const rows = rowsFor(kind);
  const isNull = (row: (string | number)[], c: number) => row[c] === "NULL";
  return (
    <section className="picture" aria-label="Kinds of join">
      <h2>Every kind of join</h2>
      <div className="chips">
        {(Object.keys(KINDS) as Kind[]).map((k) => (
          <button key={k} aria-pressed={k === kind} onClick={() => setKind(k)}>{k}</button>
        ))}
      </div>
      <p aria-live="polite">{KINDS[kind]}</p>
      <div className="cards">
        <TableCard {...simpleTable("customers", ["id", "name"], CUSTOMERS)} />
        <TableCard {...simpleTable("orders", ["id", "customer_id"], ORDERS.map(([id, c]) => [id, c ?? "NULL"]), isNull)} />
        <TableCard {...simpleTable(`${kind.toLowerCase()}: ${rows.length} rows`, ["name", "order id"], rows, isNull)} />
      </div>
    </section>
  );
}

import type { TableView } from "../components/TableCard";
import type { Table } from "./engine";
import { TABLES } from "./shop.sql";

const MOST_ROWS = 200;

/** Turn a query's answer into a table card. */
export function toCard(title: string, table: Table): TableView {
  const { columns, rows } = table;
  return {
    title,
    heads: columns.map((name) => ({ name })),
    rows: rows.slice(0, MOST_ROWS).map((row, key) => ({
      key,
      cells: row.map((v) => ({ text: v === null ? "NULL" : typeof v === "number" ? String(Math.round(v * 1e6) / 1e6) : String(v) })),
    })),
    footer: rows.length > MOST_ROWS ? `The first ${MOST_ROWS} of ${rows.length} rows` : `${rows.length} ${rows.length === 1 ? "row" : "rows"}`,
  };
}

/** The shop's tables and their columns, so nobody has to remember them. */
export function TableList({ onLook, disabled }: { onLook: (table: string) => void; disabled: boolean }) {
  return (
    <div className="tables">
      <h2>The shop's tables</h2>
      <ul>
        {Object.entries(TABLES).map(([name, columns]) => (
          <li key={name}>
            <button onClick={() => onLook(name)} disabled={disabled} aria-label={`Look inside ${name}`}>{name}</button>
            <span>{columns.join(", ")}</span>
          </li>
        ))}
      </ul>
      <p>Tap a name to look inside. The shop starts fresh every time you press Run, so you can't break anything.</p>
    </div>
  );
}

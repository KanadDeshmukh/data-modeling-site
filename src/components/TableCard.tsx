import type { ReactNode } from "react";

export type Cell = {
  text: string;
  /** Yellow highlight, used to draw the eye to a value. */
  marked?: boolean;
  /** Makes the cell a button. */
  onPress?: () => void;
  label?: string;
};

export type TableHead = { name: string; note?: string; onMove?: () => void; moveLabel?: string };

export type TableView = {
  title: string;
  heads: TableHead[];
  rows: { key: number | string; cells: Cell[] }[];
  /** Shown instead of rows while the table is still empty. */
  empty?: ReactNode;
  footer?: string;
  /** Shows a button that removes the whole table. */
  onRemove?: () => void;
};

/** One database table, drawn as a card. Used on the canvas and in the phone layout. */
export function TableCard({ title, heads, rows, empty, footer, onRemove }: TableView) {
  return (
    <section className={`card ${empty ? "card-empty" : ""}`} aria-label={`${title} table`}>
      <h3>
        {title}
        {onRemove && (
          <button className="remove nodrag" onClick={onRemove} aria-label={`Remove the ${title} table`}>×</button>
        )}
      </h3>
      {empty ? (
        <div className="empty">{empty}</div>
      ) : (
        // "nowheel" and "nodrag" tell the canvas to leave scrolling and tapping in here alone.
        <div className="rows nowheel" tabIndex={0} role="region" aria-label={`${title} rows`}>
          <table>
            <thead>
              <tr>
                {heads.map((h) => (
                  <th key={h.name} scope="col">
                    {h.onMove ? (
                      <button className="column nodrag" onClick={h.onMove} aria-label={h.moveLabel}>
                        {h.name}
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M2 5h11M10 2l3 3-3 3M14 11H3M6 8l-3 3 3 3" />
                        </svg>
                      </button>
                    ) : (
                      h.name
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  {r.cells.map((c, i) => (
                    <td key={i} className={c.marked ? "marked" : undefined}>
                      {c.onPress ? (
                        <button className="cell nodrag" onClick={c.onPress} aria-label={c.label}>
                          {c.text}
                        </button>
                      ) : (
                        c.text
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {footer && <p className="card-foot">{footer}</p>}
    </section>
  );
}

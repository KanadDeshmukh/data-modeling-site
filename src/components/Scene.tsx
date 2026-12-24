import { simpleTable } from "../shop";
import { Bean } from "./Bean";
import { TableCard } from "./TableCard";

/** The home page picture: two linked tables, and Bean looking pleased about it. */
export function Scene() {
  return (
    <div className="scene" aria-hidden="true" inert>
      <div className="scene-orders">
        <TableCard {...simpleTable("orders", ["id", "drink", "customer"], [[101, "Espresso", 1], [102, "Latte", 2], [104, "Mocha", 2]], (row, c) => c === 2 && row[2] === 2)} />
      </div>
      <div className="scene-customers">
        <TableCard {...simpleTable("customers", ["id", "name"], [[1, "Sam"], [2, "Priya"]], (row, c) => c === 0 && row[0] === 2)} />
      </div>
      <svg className="scene-link" viewBox="0 0 120 120">
        <path d="M6 8C70 0 96 30 78 98" />
        <path d="M62 84l15 16 13-18" />
      </svg>
      <Bean mood="happy" />
    </div>
  );
}

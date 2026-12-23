import type { CanvasTable } from "../components/Canvas";
import { Choices } from "../components/Choices";
import { Finished, Shell, type Check, type StepView } from "../components/Shell";
import type { TableView } from "../components/TableCard";
import { CUSTOMERS, simpleTable } from "../shop";
import { useLesson } from "../useLesson";

const STEPS = ["find", "place", "guard", "quiz", "done"] as const;
type Step = (typeof STEPS)[number];
type Place = "customers" | "orders";
const START = {
  found: false,
  place: null as Place | null,
  added: false,
  refused: false,
  quiz: null as string | null,
};

const LOST_ID = 9;
const ORDERS = [
  { no: 113, customer: 1, drink: "Mocha" },
  { no: 114, customer: 2, drink: "Latte" },
  { no: 115, customer: LOST_ID, drink: "Espresso" },
  { no: 116, customer: 2, drink: "Green tea" },
  { no: 117, customer: 3, drink: "Latte" },
];
const GOOD_ORDERS = ORDERS.filter((o) => o.customer !== LOST_ID);
const people = CUSTOMERS.slice(0, 3);

const PLACES: { id: Place; text: string }[] = [
  { id: "customers", text: "In customers: list their orders" },
  { id: "orders", text: "In orders: write the customer's id" },
];

const RESULTS: Record<Place, Check[]> = {
  customers: [
    { id: "again", ok: false, title: "Priya orders again", detail: "You squeeze another number into a crowded cell." },
    { id: "who", ok: false, title: "Who bought order 116?", detail: "You read through every customer's list to find out." },
    { id: "one", ok: false, title: "Each order has one customer", detail: "Two customers could both list order 116." },
  ],
  orders: [
    { id: "again", ok: true, title: "Priya orders again", detail: "You add one new row to orders." },
    { id: "who", ok: true, title: "Who bought order 116?", detail: "Its row says customer 2." },
    { id: "one", ok: true, title: "Each order has one customer", detail: "There is room for exactly one id." },
  ],
};

const QUIZ = [
  { id: "owners", text: "In owners: a pet id", reply: "Then each owner has room for just one pet. Omar has two!" },
  { id: "pets", text: "In pets: an owner id", reply: "Yes! Many pets can point to the same owner." },
];

export function Lesson4() {
  const { p, change, message, say, next, back, restart, index, count } = useLesson("lesson-4", STEPS, START);
  const checks =
    p.step === "place"
      ? p.place
        ? RESULTS[p.place]
        : RESULTS.orders.map((c) => ({ ...c, ok: false, detail: "Pick a place first." }))
      : undefined;
  const solved = p.place === "orders";

  // ---------- Tables ----------

  const listing = p.step === "place" && p.place === "customers";
  const customers = simpleTable(
    "customers",
    ["id", "name", ...(listing ? ["orders"] : [])],
    people.map((c) => [
      c.id,
      c.name,
      ...(listing ? [GOOD_ORDERS.filter((o) => o.customer === c.id).map((o) => o.no).join(", ")] : []),
    ]),
    (_, c) => c === 2,
  );

  const shownOrders = p.step === "find" ? ORDERS : GOOD_ORDERS;
  const hasLink = p.step !== "place" || p.place === "orders";
  const all = [...shownOrders, ...(p.step === "guard" && p.added ? [{ no: 118, customer: 2, drink: "Mocha" }] : [])];
  const orders: TableView = {
    title: "orders",
    heads: ["order", ...(hasLink ? ["customer id"] : []), "drink"].map((name) => ({ name })),
    rows: all.map((o) => ({
      key: o.no,
      cells: [
        { text: String(o.no) },
        ...(hasLink
          ? [
              {
                text: String(o.customer),
                marked: (p.step === "find" && p.found && o.customer === LOST_ID) || o.no === 118 || (p.step === "place" && hasLink),
                label: `Order ${o.no}, customer id ${o.customer}`,
                onPress:
                  p.step === "find"
                    ? () => {
                        if (o.customer === LOST_ID) {
                          say("");
                          change({ found: true });
                        } else say(`Customer ${o.customer} is ${people.find((c) => c.id === o.customer)?.name}, so this one is fine.`);
                      }
                    : undefined,
              },
            ]
          : []),
        { text: o.drink },
      ],
    })),
  };

  const tables: CanvasTable[] =
    p.step === "quiz"
      ? [
          { id: "owners", x: 0, y: 0, view: simpleTable("owners", ["id", "name"], [[1, "Omar"], [2, "Dana"]]) },
          { id: "pets", x: 360, y: 0, view: simpleTable("pets", ["id", "name"], [[1, "Biscuit (Omar's)"], [2, "Waffles (Omar's)"], [3, "Pickle (Dana's)"]]) },
        ]
      : [
          { id: "customers", x: 0, y: 0, view: customers },
          { id: "orders", x: 460, y: 0, view: orders },
        ];

  // ---------- Story ----------

  const steps: Record<Step, StepView> = {
    find: {
      mood: p.found ? "worried" : "happy",
      title: p.found ? "Order 115 belongs to nobody" : "Something is lost",
      body: p.found ? (
        <>
          <p>It says customer 9, but we have no customer 9. Somebody typed the wrong number, and nothing stopped them.</p>
          <p>Let's think about how these tables should be joined, and then protect that link.</p>
        </>
      ) : (
        <>
          <p>Each order has a customer id, so we can look up who bought it.</p>
          <p>But one of these orders belongs to nobody. Tap its customer id.</p>
        </>
      ),
      action: <button className="go" onClick={next} disabled={!p.found}>Let's fix it</button>,
    },
    place: {
      mood: solved ? "proud" : p.place ? "worried" : "happy",
      title: solved ? "One id per order, and it fits" : "Where should the link go?",
      body: (
        <>
          <p>
            One customer can have <b>many</b> orders. Each order has just <b>one</b> customer. So where do we write down
            who bought what?
          </p>
          <Choices options={PLACES} picked={p.place} onPick={(place) => change({ place })} />
        </>
      ),
      action: solved ? <button className="go" onClick={next}>Next</button> : null,
    },
    guard: {
      mood: p.refused && p.added ? "proud" : "happy",
      title: "Now protect the link",
      body: (
        <>
          <p>I told the database a rule: a customer id in orders must exist in customers. Try to break it!</p>
          <div className="choices">
            <button
              onClick={() => {
                say("Refused! There is no customer 9, so the order was not saved.");
                change({ refused: true });
              }}
            >
              Add an order for customer 9
            </button>
            <button
              onClick={() => {
                say(p.added ? "Order 118 is already there." : "Saved. Customer 2 is Priya.");
                change({ added: true });
              }}
            >
              Add an order for customer 2
            </button>
            <button onClick={() => say("Refused! Priya still has orders, and they would belong to nobody.")}>
              Delete Priya from customers
            </button>
          </div>
        </>
      ),
      action: <button className="go" onClick={next} disabled={!p.refused || !p.added}>Next</button>,
    },
    quiz: {
      mood: p.quiz ? (p.quiz === "pets" ? "proud" : "worried") : "happy",
      title: "Back to the vet",
      body: (
        <>
          <p>An owner can have many pets. Each pet has one owner. Where should the link go?</p>
          <Choices options={QUIZ} picked={p.quiz} onPick={(quiz) => change({ quiz })} />
        </>
      ),
      action: <button className="go" onClick={next} disabled={p.quiz !== "pets"}>Finish the lesson</button>,
    },
    done: {
      mood: "proud",
      title: "The \"many\" side holds the link",
      body: (
        <>
          <p>
            A column that points to a row in another table is a <mark>foreign key</mark>.
          </p>
          <p>
            One customer with many orders is a <mark>one-to-many</mark> link. The foreign key goes in the table that
            there are many of.
          </p>
        </>
      ),
      action: <Finished lesson="lesson-4" onRestart={restart} />,
    },
  };

  const linked = p.step === "guard" || p.step === "done" || (p.step === "place" && solved);
  return (
    <Shell
      lesson="lesson-4"
      index={index}
      count={count}
      now={steps[p.step]}
      message={message}
      onBack={back}
      canvas={p.step === "quiz" ? "quiz" : "shop"}
      tables={tables}
      links={linked ? [{ from: "customers", to: "orders", label: "one to many" }] : []}
      checks={checks}
      onSolved={next}
    />
  );
}

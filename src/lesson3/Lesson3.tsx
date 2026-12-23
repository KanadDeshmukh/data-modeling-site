import type { CanvasTable } from "../components/Canvas";
import { Choices } from "../components/Choices";
import { Finished, Shell, type StepView } from "../components/Shell";
import type { TableView } from "../components/TableCard";
import { simpleTable } from "../shop";
import { useLesson } from "../useLesson";
import { PEOPLE, checkKey, keyOf, type Key } from "./keys";

const STEPS = ["meet", "choose", "quiz", "done"] as const;
type Step = (typeof STEPS)[number];
const START = { guessed: false, key: null as Key | null, quiz: null as string | null };

const KEYS: { id: Key; text: string }[] = [
  { id: "name", text: "Their name" },
  { id: "id", text: "A number we give them" },
  { id: "phone", text: "Their phone number" },
  { id: "both", text: "Name and phone together" },
];

const QUIZ = [
  { id: "title", text: "The title", reply: "Not safe. The library owns three copies of the same book." },
  { id: "barcode", text: "A barcode sticker on each copy", reply: "Yes! Every copy gets its own, and it never needs to change." },
  { id: "shelf", text: "The shelf it's on", reply: "Not safe. A shelf holds many books, and books get moved." },
];

// Who bought each order: the first Priya, Sam, and the second Priya.
const ORDERS = [
  { no: 110, buyer: PEOPLE[1], drink: "Latte" },
  { no: 111, buyer: PEOPLE[0], drink: "Espresso" },
  { no: 112, buyer: PEOPLE[3], drink: "Mocha" },
];

const KEY_NAME: Record<Key, string> = { name: "customer", id: "customer id", phone: "customer phone", both: "customer" };

export function Lesson3() {
  const { p, change, message, say, next, back, restart, index, count } = useLesson("lesson-3", STEPS, START);
  const key: Key = p.step === "meet" ? "name" : p.step === "choose" ? (p.key ?? "name") : "id";
  const checks = checkKey(p.key);
  const solved = checks.every((c) => c.ok);

  // ---------- Tables ----------

  const showId = key === "id";
  const customers: TableView = {
    title: "customers",
    heads: [...(showId ? ["id"] : []), "name", "phone"].map((name) => ({ name })),
    rows: PEOPLE.map((person) => ({
      key: person.id,
      cells: [
        ...(showId ? [{ text: String(person.id), marked: true }] : []),
        { text: person.name, marked: p.step === "choose" && p.key !== null && (key === "name" || key === "both") },
        p.step === "meet"
          ? {
              text: person.phone,
              label: `Call ${person.name} on ${person.phone}`,
              onPress: () => {
                if (person.name !== "Priya") return say(`That's ${person.name}. The mocha is for Priya.`);
                say("Maybe? The order only says \"Priya\", and we have two. We'd be guessing!");
                change({ guessed: true });
              },
            }
          : { text: person.phone, marked: p.step === "choose" && (key === "phone" || key === "both") },
      ],
    })),
  };
  const orders = simpleTable(
    "orders",
    ["order", KEY_NAME[key], "drink"],
    ORDERS.map((o) => [o.no, keyOf(o.buyer, key), o.drink]),
    (row, c) => (p.step === "meet" ? row[0] === 112 : p.step === "choose" && p.key !== null && c === 1),
  );
  const tables: CanvasTable[] =
    p.step === "quiz"
      ? [
          {
            id: "books",
            x: 0,
            y: 0,
            view: simpleTable("library books", ["title", "shelf", "barcode"], [
              ["The Hobbit", "A3", "30071"],
              ["The Hobbit", "A3", "30072"],
              ["The Hobbit", "B1", "30073"],
              ["Emma", "A3", "30090"],
            ]),
          },
        ]
      : [
          { id: "customers", x: 0, y: 0, view: customers },
          { id: "orders", x: 470, y: 30, view: orders },
        ];

  // ---------- Story ----------

  const steps: Record<Step, StepView> = {
    meet: {
      mood: p.guessed ? "worried" : "happy",
      title: "Priya's mocha is ready",
      body: (
        <>
          <p>A second Priya has started coming to the shop. How nice!</p>
          <p>Order 112 is ready. Tap a phone number in customers to call the right person.</p>
        </>
      ),
      action: <button className="go" onClick={next} disabled={!p.guessed}>We need a better way</button>,
    },
    choose: {
      mood: solved ? "proud" : p.key ? "worried" : "happy",
      title: solved ? "Now everyone is different" : "How do we tell people apart?",
      body: (
        <>
          <p>
            {solved
              ? "The number means nothing by itself, and that's why it works. It never has to change, and nobody else has it."
              : "Pick what each order should write down to say who it belongs to. I'll test your idea."}
          </p>
          <Choices options={KEYS} picked={p.key} onPick={(k) => change({ key: k })} />
        </>
      ),
      action: solved ? <button className="go" onClick={next}>Next</button> : null,
    },
    quiz: {
      mood: p.quiz ? (p.quiz === "barcode" ? "proud" : "worried") : "happy",
      title: "Help the library too",
      body: (
        <>
          <p>A library wants to tell every book on its shelves apart. What should it use?</p>
          <Choices options={QUIZ} picked={p.quiz} onPick={(quiz) => change({ quiz })} />
        </>
      ),
      action: <button className="go" onClick={next} disabled={p.quiz !== "barcode"}>Finish the lesson</button>,
    },
    done: {
      mood: "proud",
      title: "Every row needs its own id",
      body: (
        <>
          <p>
            The column that tells every row apart is called the <mark>primary key</mark>.
          </p>
          <p>A good one is never repeated, never empty, and never needs to change.</p>
        </>
      ),
      action: <Finished lesson="lesson-3" onRestart={restart} />,
    },
  };

  return (
    <Shell
      lesson="lesson-3"
      index={index}
      count={count}
      now={steps[p.step]}
      message={message}
      onBack={back}
      canvas={p.step === "quiz" ? "quiz" : "shop"}
      tables={tables}
      links={p.step === "done" || (p.step === "choose" && solved) ? [{ from: "customers", to: "orders", label: "linked by id" }] : []}
      checks={p.step === "choose" ? checks : undefined}
      onSolved={next}
    />
  );
}

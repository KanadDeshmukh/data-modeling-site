import { useEffect, useState, type ReactNode } from "react";
import { Bean, type Mood } from "../components/Bean";
import { Canvas, type CanvasTable } from "../components/Canvas";
import type { Cell } from "../components/TableCard";
import { NEWEST_PHONE, NEW_PHONE, OLD_PHONE, ORDERS, PRIYA, type Column } from "./data";
import { checkDesign, splitSheet } from "./design";

const STEPS = ["meet", "update", "result", "split", "payoff", "quiz", "done"] as const;
type Step = (typeof STEPS)[number];

type Progress = {
  step: Step;
  /** Orders where the learner changed Priya's number. */
  updated: number[];
  moved: Column[];
  secondChange: boolean;
  quiz: string | null;
  words: string;
};

const START: Progress = { step: "meet", updated: [], moved: [], secondChange: false, quiz: null, words: "" };
const SAVE_KEY = "data-modeling:lesson-1";

// Saving can fail, for example in a private window. The lesson still works without it.
function load(): Progress {
  try {
    const saved = { ...START, ...JSON.parse(localStorage.getItem(SAVE_KEY) ?? "{}") } as Progress;
    return STEPS.includes(saved.step) ? saved : START;
  } catch {
    return START;
  }
}

const HEADING: Record<Column, string> = { customer: "customer", phone: "phone", drink: "drink", price: "price" };
const priyasOrders = ORDERS.filter((o) => o.customer === PRIYA).map((o) => o.no);

const QUIZ = [
  { id: "date", text: "Visit date", reply: "Not this one. Each visit has its own date, so nothing is being repeated by mistake." },
  { id: "phone", text: "Owner's phone", reply: "Yes! The phone number belongs to the owner, not to the visit. Give owners a table of their own." },
  { id: "reason", text: "Reason for visit", reply: "Not this one. The reason belongs to that one visit, so it is in the right place." },
];

const VISITS = [
  ["Biscuit", "Omar", "555-0111", "3 May", "Sore paw"],
  ["Waffles", "Omar", "555-0111", "3 May", "Vaccine"],
  ["Pickle", "Dana", "555-0136", "9 May", "Check-up"],
  ["Biscuit", "Omar", "555-0111", "21 May", "Check-up"],
];

export function Lesson1() {
  const [p, setP] = useState(load);
  const [message, setMessage] = useState("");
  const [hint, setHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const change = (next: Partial<Progress>) => setP((old) => ({ ...old, ...next }));

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(p));
    } catch {
      /* progress just won't be remembered */
    }
  }, [p]);

  const go = (step: Step) => {
    setMessage("");
    setHint(false);
    change({ step });
    window.scrollTo({ top: 0 });
  };
  const next = () => go(STEPS[STEPS.indexOf(p.step) + 1]);
  const back = () => go(STEPS[STEPS.indexOf(p.step) - 1]);
  const restart = () => {
    setMessage("");
    setShowAnswer(false);
    setP(START);
  };

  // ---------- What the tables show ----------

  const inSheet = p.step === "meet" || p.step === "update" || p.step === "result";
  // Once the split begins, the sheet has been put right: every Priya row has the new number.
  const orders = ORDERS.map((o) => {
    if (o.customer !== PRIYA) return o;
    if (inSheet) return { ...o, phone: p.updated.includes(o.no) ? NEW_PHONE : OLD_PHONE };
    return { ...o, phone: p.secondChange ? NEWEST_PHONE : NEW_PHONE };
  });
  const moved: Column[] = p.step === "split" ? p.moved : ["customer", "phone"];
  const split = splitSheet(orders, moved);
  const checks = checkDesign(orders, split);
  const solved = checks.every((c) => c.ok);

  function sheetTables(): CanvasTable[] {
    const phoneCell = (no: number, customer: string, phone: string): Cell => {
      if (p.step !== "update") return { text: phone, marked: p.step === "result" && customer === PRIYA };
      return {
        text: phone,
        marked: p.updated.includes(no),
        label: `${customer}'s phone in order ${no}: ${phone}. Change it`,
        onPress: () => {
          if (customer !== PRIYA) return setMessage(`That's ${customer}'s number. We only want Priya's.`);
          setMessage("");
          const has = p.updated.includes(no);
          change({ updated: has ? p.updated.filter((n) => n !== no) : [...p.updated, no] });
        },
      };
    };
    return [
      {
        id: "sheet",
        x: 0,
        y: 0,
        view: {
          title: "orders",
          heads: ["order", "customer", "phone", "drink", "price"].map((name) => ({ name })),
          rows: orders.map((o) => ({
            key: o.no,
            cells: [
              { text: String(o.no) },
              { text: o.customer, marked: p.step === "result" && o.customer === PRIYA },
              phoneCell(o.no, o.customer, o.phone),
              { text: o.drink },
              { text: o.price },
            ],
          })),
          footer: `${orders.length} orders. Scroll to see them all.`,
        },
      },
    ];
  }

  function splitTables(): CanvasTable[] {
    const choosing = p.step === "split";
    const toggle = (c: Column) =>
      change({ moved: p.moved.includes(c) ? p.moved.filter((m) => m !== c) : [...p.moved, c] });
    const linked = split.moved.length > 0;
    const head = (c: Column, target: string) => ({
      name: HEADING[c],
      onMove: choosing ? () => toggle(c) : undefined,
      moveLabel: `Move ${HEADING[c]} to ${target}`,
    });

    const customers: CanvasTable = {
      id: "customers",
      x: 0,
      y: 40,
      view: {
        title: "customers",
        heads: [{ name: "id" }, ...split.moved.map((c) => head(c, "orders"))],
        rows: split.newTable.map((r) => ({
          key: r.id,
          cells: [
            { text: String(r.id) },
            ...split.moved.map((c, i): Cell => {
              const priyasPhone = p.step === "payoff" && c === "phone" && r.values.includes(PRIYA);
              return {
                text: r.values[i],
                marked: priyasPhone,
                label: priyasPhone ? `Priya's phone: ${r.values[i]}. Change it` : undefined,
                onPress: priyasPhone && !p.secondChange ? () => change({ secondChange: true }) : undefined,
              };
            }),
          ],
        })),
        empty: linked ? undefined : "Nothing here yet. Tap a column name in orders to move it here.",
      },
    };
    const ordersTable: CanvasTable = {
      id: "orders",
      x: 450,
      y: 0,
      view: {
        title: "orders",
        heads: [
          { name: "order" },
          ...(linked ? [{ name: "customer id" }] : []),
          ...split.kept.map((c) => head(c, "customers")),
        ],
        rows: orders.map((o) => {
          const follows = p.step === "payoff" && p.secondChange && o.customer === PRIYA;
          return {
            key: o.no,
            cells: [
              { text: String(o.no) },
              ...(linked ? [{ text: String(split.link.get(o.no)), marked: follows }] : []),
              ...split.kept.map((c) => ({ text: o[c] })),
            ],
          };
        }),
        footer: `${orders.length} orders. Scroll to see them all.`,
      },
    };
    return [customers, ordersTable];
  }

  const quizTables: CanvasTable[] = [
    {
      id: "visits",
      x: 0,
      y: 0,
      view: {
        title: "vet visits",
        heads: ["pet", "owner", "owner's phone", "visit date", "reason"].map((name) => ({ name })),
        rows: VISITS.map((cells, i) => ({ key: i, cells: cells.map((text) => ({ text })) })),
      },
    },
  ];

  const tables = inSheet ? sheetTables() : p.step === "quiz" ? quizTables : splitTables();
  const showLink = !inSheet && p.step !== "quiz" && split.moved.length > 0;

  // ---------- What Bean says ----------

  const found = p.updated.length;
  const total = priyasOrders.length;
  const picked = QUIZ.find((q) => q.id === p.quiz);

  const steps: Record<Step, { mood: Mood; title: string; body: ReactNode; action: ReactNode }> = {
    meet: {
      mood: "happy",
      title: "One big sheet",
      body: (
        <>
          <p>Hi, I'm Bean. I run a tiny coffee shop, and I write every order in this one sheet.</p>
          <p>It works! Each row is one order: who bought it, their phone number, the drink and the price.</p>
          <p>Have a look around. Then I need a small favor.</p>
        </>
      ),
      action: <button className="go" onClick={next}>What's the favor?</button>,
    },
    update: {
      mood: "happy",
      title: "Priya has a new number",
      body: (
        <>
          <p>
            Priya's new phone number is <mark>{NEW_PHONE}</mark>.
          </p>
          <p>Tap her old number in the sheet to change it. Press the button below when you think you're finished.</p>
        </>
      ),
      action: <button className="go" onClick={next} disabled={found === 0}>I'm finished</button>,
    },
    result: {
      mood: found < total ? "worried" : "happy",
      title: found < total ? "Uh-oh, two numbers" : "You got them all!",
      body:
        found < total ? (
          <>
            <p>
              Priya is in the sheet {total} times, and you changed {found}. Now it says she has two different phone
              numbers.
            </p>
            <p>Which one is right? The sheet can't tell us. It wasn't your fault, the sheet made it easy to miss one.</p>
          </>
        ) : (
          <>
            <p>You changed the same number {total} times. Well spotted!</p>
            <p>But what if Priya had 300 orders? Miss just one and the sheet would say she has two different numbers.</p>
          </>
        ),
      action: <button className="go" onClick={next}>Let's fix the sheet</button>,
    },
    split: {
      mood: solved ? "proud" : p.moved.length ? "worried" : "happy",
      title: solved ? "That's a good design!" : "Make a second table",
      body: solved ? (
        <>
          <p>Facts about a customer now live in customers. Facts about an order stay in orders.</p>
          <p>
            See the new <b>customer id</b> column? I added it so each order still knows who it belongs to.
          </p>
        </>
      ) : (
        <>
          <p>I've put Priya's number right everywhere. Now let's stop this from happening again.</p>
          <p>
            <b>Tap a column name to move it</b> into the customers table. Tap it again to move it back. Which columns
            are about the customer, and not about one order?
          </p>
          {hint && (
            <p className="hint">
              Priya bought a latte, then a mocha. Did her name change? Did her phone? Did her drink? Move only the things
              that stayed the same.
            </p>
          )}
        </>
      ),
      action: solved ? (
        <button className="go" onClick={next}>Try it out</button>
      ) : (
        <>
          <button className="quiet" onClick={() => setHint(true)} disabled={hint}>Give me a hint</button>
          <button className="quiet" onClick={() => change({ moved: ["customer", "phone"] })}>Show me</button>
        </>
      ),
    },
    payoff: {
      mood: p.secondChange ? "proud" : "happy",
      title: p.secondChange ? "One tap. All done!" : "Guess who changed numbers again",
      body: p.secondChange ? (
        <>
          <p>You changed one row. All {total} of Priya's orders point to that row, so they all have the right number.</p>
          <p>There is only one copy, so it can't disagree with itself.</p>
        </>
      ) : (
        <p>
          Priya's number is now <mark>{NEWEST_PHONE}</mark>. Tap her number in customers to change it.
        </p>
      ),
      action: <button className="go" onClick={next} disabled={!p.secondChange}>Next</button>,
    },
    quiz: {
      mood: picked ? (picked.id === "phone" ? "proud" : "worried") : "happy",
      title: "Can you spot it somewhere else?",
      body: (
        <>
          <p>My friend is a vet, and this is their sheet. Which of these columns could cause the same trouble?</p>
          <div className="choices">
            {QUIZ.map((q) => (
              <button key={q.id} aria-pressed={p.quiz === q.id} onClick={() => change({ quiz: q.id })}>
                {q.text}
              </button>
            ))}
          </div>
          <p aria-live="polite">{picked?.reply}</p>
        </>
      ),
      action: <button className="go" onClick={next} disabled={p.quiz !== "phone"}>Finish the lesson</button>,
    },
    done: {
      mood: "proud",
      title: "You just did data modeling",
      body: (
        <>
          <p>
            Data modeling is deciding which tables you need and what goes in each. The trouble you fixed has a name:{" "}
            <mark>redundancy</mark>, the same fact written in more than one place.
          </p>
          <label htmlFor="words">In your own words, why was the first sheet a problem?</label>
          <textarea id="words" rows={3} value={p.words} onChange={(e) => change({ words: e.target.value })} />
          {showAnswer && (
            <p className="hint">
              Mine would be: "Priya's number was copied into every order, so I had to change every copy. If I missed one,
              the sheet disagreed with itself."
            </p>
          )}
        </>
      ),
      action: (
        <>
          <button className="go" onClick={() => setShowAnswer(true)} disabled={showAnswer || !p.words.trim()}>
            Compare with Bean's answer
          </button>
          <button className="quiet" onClick={restart}>Start again</button>
        </>
      ),
    },
  };

  const now = steps[p.step];
  const index = STEPS.indexOf(p.step);

  return (
    <div className="lesson">
      <header>
        <h1>Lesson 1: One big sheet</h1>
        <div className="progress" role="img" aria-label={`Step ${index + 1} of ${STEPS.length}`}>
          {STEPS.map((s, i) => (
            <i key={s} className={i <= index ? "on" : ""} />
          ))}
        </div>
      </header>

      <main>
        <section className="story">
          <Bean mood={now.mood} />
          <div className="bubble">
            <h2>{now.title}</h2>
            {now.body}
          </div>
          <p className="message" aria-live="polite">{message}</p>
          <div className="actions">
            {now.action}
            {index > 0 && p.step !== "done" && <button className="back" onClick={back}>Back</button>}
          </div>
        </section>

        <section className="canvas" aria-label="Canvas">
          <Canvas
            key={inSheet ? "sheet" : p.step === "quiz" ? "quiz" : "split"}
            tables={tables}
            link={showLink ? { from: "customers", to: "orders", label: "linked by id" } : undefined}
          />
        </section>

        {p.step === "split" && (
          <section className="checks" aria-label="Testing your design">
            <h2>Testing your design</h2>
            <ul aria-live="polite">
              {checks.map((c) => (
                <li key={c.id} className={c.ok ? "ok" : ""}>
                  <svg viewBox="0 0 24 24" role="img" aria-label={c.ok ? "Works" : "Problem"}>
                    <circle cx="12" cy="12" r="10.5" />
                    <path d={c.ok ? "M7 12.5l3.5 3.5L17 8.5" : "M8.5 8.5l7 7M15.5 8.5l-7 7"} />
                  </svg>
                  <span>
                    <b>{c.title}</b>
                    {c.detail}
                  </span>
                </li>
              ))}
            </ul>
            {solved && <button className="go small-only" onClick={next}>Try it out</button>}
          </section>
        )}
      </main>
    </div>
  );
}

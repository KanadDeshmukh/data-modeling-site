import type { CanvasTable } from "../components/Canvas";
import { Choices } from "../components/Choices";
import { Finished, Shell, type StepView } from "../components/Shell";
import { simpleTable } from "../shop";
import { useLesson } from "../useLesson";
import { HOME, QUEUE, SHEET, problem, type Column, type Table } from "./sorting";

const STEPS = ["meet", "sort", "quiz", "done"] as const;
type Step = (typeof STEPS)[number];
const START = { sorted: 0, quiz: null as string | null };

const TABLES: { id: Table; text: string }[] = [
  { id: "customers", text: "customers" },
  { id: "drinks", text: "drinks" },
  { id: "orders", text: "orders" },
];

const QUIZ = [
  { id: "customers", text: "customers", reply: "Not quite. Priya might pay by card today and with cash tomorrow." },
  { id: "drinks", text: "drinks", reply: "Not quite. Lattes get paid for in all sorts of ways." },
  { id: "orders", text: "orders", reply: "Yes! How it was paid is a fact about that one order." },
];

const different = (column: Column) => [...new Set(SHEET.map((r) => r[column]))];

export function Lesson2() {
  const { p, change, message, say, next, back, restart, index, count } = useLesson("lesson-2", STEPS, START);
  const asking: Column | undefined = p.step === "sort" ? QUEUE[p.sorted] : undefined;
  const placed = p.step === "meet" ? [] : p.step === "sort" ? QUEUE.slice(0, p.sorted) : QUEUE;

  function put(table: Table) {
    if (!asking) return;
    const trouble = problem(asking, table);
    say(trouble);
    if (!trouble) change({ sorted: p.sorted + 1 });
  }

  // ---------- Tables ----------

  const sheetColumns = ["order", "customer", "phone", "drink", "menu price", "has milk", "time"] as const;
  const sheet: CanvasTable = {
    id: "sheet",
    x: 90,
    y: 0,
    view: simpleTable(
      "the big sheet",
      [...sheetColumns],
      SHEET.map((r) => sheetColumns.map((c) => r[c])),
      (_, c) => sheetColumns[c] === asking,
    ),
  };

  /** A table for one kind of thing, showing the columns sorted so far. */
  function thing(id: "customers" | "drinks", key: "customer" | "drink", x: number): CanvasTable {
    const columns = placed.filter((c) => HOME[c] === id);
    const rows = different(key).map((name, i) => {
      const source = SHEET.find((r) => r[key] === name)!;
      return [i + 1, ...columns.map((c) => source[c])];
    });
    const view = simpleTable(id, ["id", ...columns], rows);
    return { id, x, y: 330, view: columns.length ? view : { ...view, empty: "Empty for now" } };
  }

  const orderColumns = [
    "order",
    ...(placed.includes("customer") ? ["customer id"] : []),
    ...(placed.includes("drink") ? ["drink id"] : []),
    ...(placed.includes("time") ? ["time"] : []),
  ];
  const orders: CanvasTable = {
    id: "orders",
    x: 350,
    y: 330,
    view: simpleTable(
      "orders",
      orderColumns,
      SHEET.map((r) =>
        orderColumns.map((c) => {
          if (c === "customer id") return different("customer").indexOf(r.customer) + 1;
          if (c === "drink id") return different("drink").indexOf(r.drink) + 1;
          return c === "time" ? r.time : r.order;
        }),
      ),
    ),
  };

  const three = [thing("customers", "customer", 0), orders, thing("drinks", "drink", 790)];
  const tables = p.step === "meet" ? [sheet] : p.step === "sort" ? [sheet, ...three] : three;
  const links = [
    ...(placed.includes("customer") ? [{ from: "customers", to: "orders", label: "" }] : []),
    ...(placed.includes("drink") ? [{ from: "orders", to: "drinks", label: "" }] : []),
  ];

  // ---------- Story ----------

  const steps: Record<Step, StepView> = {
    meet: {
      mood: "worried",
      title: "My sheet grew again",
      body: (
        <>
          <p>I added more columns: the menu price, whether a drink has milk, and the time of each order.</p>
          <p>Now one row talks about three different kinds of thing: a customer, a drink and an order.</p>
          <p>Will you help me sort them into three tables?</p>
        </>
      ),
      action: <button className="go" onClick={next}>Let's sort</button>,
    },
    sort: {
      mood: message ? "worried" : asking ? "happy" : "proud",
      title: asking ? `Where does "${asking}" go?` : "Everything has a home",
      body: asking ? (
        <>
          <p>Look at the yellow column. Is it a fact about a customer, a drink, or one single order?</p>
          <Choices options={TABLES} picked={null} onPick={put} />
        </>
      ) : (
        <>
          <p>Each table is now about one kind of thing, and each column is a fact about that thing.</p>
          <p>The orders table uses ids to say which customer and which drink.</p>
        </>
      ),
      action: asking ? null : <button className="go" onClick={next}>Next</button>,
    },
    quiz: {
      mood: p.quiz ? (p.quiz === "orders" ? "proud" : "worried") : "happy",
      title: "One more column",
      body: (
        <>
          <p>I also want to write down whether people paid by card or cash. Which table should it go in?</p>
          <Choices options={QUIZ} picked={p.quiz} onPick={(quiz) => change({ quiz })} />
        </>
      ),
      action: <button className="go" onClick={next} disabled={p.quiz !== "orders"}>Finish the lesson</button>,
    },
    done: {
      mood: "proud",
      title: "One table for each kind of thing",
      body: (
        <>
          <p>
            A kind of thing you keep facts about is called an <mark>entity</mark>. A fact about it is an{" "}
            <mark>attribute</mark>.
          </p>
          <p>When you're not sure where a column goes, ask: "What is this a fact about?"</p>
        </>
      ),
      action: <Finished lesson="lesson-2" onRestart={restart} />,
    },
  };

  return (
    <Shell
      lesson="lesson-2"
      index={index}
      count={count}
      now={steps[p.step]}
      message={message}
      onBack={() => {
        if (p.step === "sort" && p.sorted > 0) {
          say("");
          change({ sorted: p.sorted - 1 });
        } else back();
      }}
      canvas={p.step === "meet" ? "sheet" : p.step === "sort" ? "sort" : "three"}
      tables={tables}
      links={links}
    />
  );
}

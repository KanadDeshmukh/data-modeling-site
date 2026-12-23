import type { CanvasLink, CanvasTable } from "../components/Canvas";
import { Choices } from "../components/Choices";
import { Finished, Shell, type Check, type StepView } from "../components/Shell";
import { CUSTOMERS, DRINKS, money, simpleTable } from "../shop";
import { useLesson } from "../useLesson";

const STEPS = ["meet", "design", "build", "quiz", "done"] as const;
type Step = (typeof STEPS)[number];
type Design = "cell" | "middle" | "columns" | "rows";
const START = {
  design: null as Design | null,
  /** How many of each drink the learner added to Mei's order, by drink id. */
  added: {} as Record<number, number>,
  quiz: null as string | null,
};

const DESIGNS: { id: Design; text: string }[] = [
  { id: "cell", text: "Write both in one cell" },
  { id: "middle", text: "Make a third table in between" },
  { id: "columns", text: "Add a \"drink 2\" column" },
  { id: "rows", text: "Write the order twice" },
];

const TITLES = ["Someone orders three drinks", "Count the lattes sold today", "Order 120 changes to Mei's account"];
const results = (...rows: [boolean, string][]): Check[] =>
  rows.map(([ok, detail], i) => ({ id: String(i), ok, title: TITLES[i], detail }));

const RESULTS: Record<Design, Check[]> = {
  cell: results(
    [true, "It fits, but the cell gets crowded."],
    [false, "You must open every cell and pick the numbers apart."],
    [true, "You edit 1 row."],
  ),
  columns: results(
    [false, "There's no \"drink 3\" column."],
    [false, "You have to look in two columns and add them up."],
    [true, "You edit 1 row."],
  ),
  rows: results(
    [true, "You add another row."],
    [true, "You count the rows with drink 2."],
    [false, "You edit 2 rows. Miss one and the order has two owners."],
  ),
  middle: results(
    [true, "You add another row to order items."],
    [true, "You add up the rows with drink 2."],
    [true, "You edit 1 row."],
  ),
};

const QUIZ = [
  { id: "students", text: "Put a class id in students", reply: "Then each student could take only one class." },
  { id: "classes", text: "Put a student id in classes", reply: "Then each class could have only one student. Lonely!" },
  { id: "middle", text: "Add a table between them", reply: "Yes! Each row says: this student takes this class." },
];

const WANTED: Record<number, number> = { 2: 2, 3: 1 };

export function Lesson5() {
  const { p, change, message, say, next, back, restart, index, count } = useLesson("lesson-5", STEPS, START);
  const design: Design | null = p.step === "meet" ? null : p.step === "design" ? p.design : "middle";
  const checks =
    p.step === "design"
      ? p.design
        ? RESULTS[p.design]
        : TITLES.map((title, i) => ({ id: String(i), ok: false, title, detail: "Pick an idea first." }))
      : undefined;
  const solved = p.design === "middle";
  const building = p.step === "build" || p.step === "done";
  const complete = DRINKS.every((d) => (p.added[d.id] ?? 0) === (WANTED[d.id] ?? 0));

  function add(id: number) {
    const now = p.added[id] ?? 0;
    if (now >= (WANTED[id] ?? 0)) {
      return say(WANTED[id] ? `That's enough of drink ${id} for Mei.` : "Mei didn't ask for an espresso.");
    }
    say(now ? "She already has one, so we raise the quantity. No new row needed." : "");
    change({ added: { ...p.added, [id]: now + 1 } });
  }

  // ---------- Tables ----------

  const drinks: CanvasTable = {
    id: "drinks",
    x: 840,
    y: 0,
    view: simpleTable("drinks", ["id", "name", "price"], DRINKS.map((d) => [d.id, d.name, money(d.cents)])),
  };

  function ordersView() {
    const mark = (row: (string | number)[], c: number) => row[0] === 120 && c >= 2;
    switch (design) {
      case "cell":
        return simpleTable("orders", ["order", "customer id", "drink ids"], [[119, 1, "1"], [120, 2, "2, 3"]], mark);
      case "columns":
        return simpleTable("orders", ["order", "customer id", "drink 1", "drink 2"], [[119, 1, 1, ""], [120, 2, 2, 3]], mark);
      case "rows":
        return simpleTable("orders", ["order", "customer id", "drink id"], [[119, 1, 1], [120, 2, 2], [120, 2, 3]], (row) => row[0] === 120);
      case "middle":
        return simpleTable("orders", ["order", "customer id"], [[119, 1], [120, 2], ...(building ? [[121, 3]] : [])]);
      default:
        return simpleTable("orders", ["order", "customer id", "drink id"], [[119, 1, 1], [120, 2, "2 … and 3?"]], mark);
    }
  }

  const items: CanvasTable = {
    id: "items",
    x: 370,
    y: 60,
    view: simpleTable(
      "order items",
      ["order", "drink id", "quantity"],
      [
        [119, 1, 1],
        [120, 2, 1],
        [120, 3, 1],
        ...(building ? DRINKS.filter((d) => p.added[d.id]).map((d) => [121, d.id, p.added[d.id]]) : []),
      ],
      (row) => (building ? row[0] === 121 : row[0] === 120),
    ),
  };

  const orders: CanvasTable = { id: "orders", x: 0, y: 0, view: ordersView() };
  const quizTables: CanvasTable[] = [
    { id: "students", x: 0, y: 0, view: simpleTable("students", ["id", "name"], [[1, "Asha"], [2, "Ben"], [3, "Chloe"]]) },
    { id: "classes", x: 400, y: 0, view: simpleTable("classes", ["id", "name"], [[1, "Art"], [2, "Math"], [3, "Music"]]) },
  ];
  const tables =
    p.step === "quiz" ? quizTables : design === "middle" ? [orders, items, drinks] : [orders, { ...drinks, x: 560 }];
  const links: CanvasLink[] =
    p.step !== "quiz" && design === "middle"
      ? [
          { from: "orders", to: "items", label: "" },
          { from: "items", to: "drinks", label: "" },
        ]
      : [];

  // ---------- Story ----------

  const steps: Record<Step, StepView> = {
    meet: {
      mood: "worried",
      title: "Two drinks, one order",
      body: (
        <>
          <p>{CUSTOMERS[1].name} wants a latte and a green tea, both in order 120.</p>
          <p>But each order has one little cell for a drink. Where do I put the second one?</p>
        </>
      ),
      action: <button className="go" onClick={next}>Let's try some ideas</button>,
    },
    design: {
      mood: solved ? "proud" : p.design ? "worried" : "happy",
      title: solved ? "The table in the middle wins" : "What would you do?",
      body: (
        <>
          <p>
            {solved
              ? "Each row in order items says: this order has this drink, this many times. There's always room for one more row."
              : "Pick an idea and see how it holds up. They all look fine at first!"}
          </p>
          <Choices options={DESIGNS} picked={p.design} onPick={(d) => change({ design: d })} />
        </>
      ),
      action: solved ? <button className="go" onClick={next}>Next</button> : null,
    },
    build: {
      mood: complete ? "proud" : "happy",
      title: complete ? "Order 121 is ready" : "You take the next order",
      body: complete ? (
        <p>Two rows in order items, and we didn't change the shape of any table. That's how you know a design fits.</p>
      ) : (
        <>
          <p>
            Mei would like <b>two lattes</b> and <b>one green tea</b>. Tap the drinks to add them to order 121.
          </p>
          <div className="choices">
            {DRINKS.map((d) => (
              <button key={d.id} onClick={() => add(d.id)}>Add: {d.name}</button>
            ))}
          </div>
        </>
      ),
      action: <button className="go" onClick={next} disabled={!complete}>Next</button>,
    },
    quiz: {
      mood: p.quiz ? (p.quiz === "middle" ? "proud" : "worried") : "happy",
      title: "Now a school",
      body: (
        <>
          <p>A student takes many classes, and a class has many students. How do we link them?</p>
          <Choices options={QUIZ} picked={p.quiz} onPick={(quiz) => change({ quiz })} />
        </>
      ),
      action: <button className="go" onClick={next} disabled={p.quiz !== "middle"}>Finish the lesson</button>,
    },
    done: {
      mood: "proud",
      title: "Many on both sides? Add a table",
      body: (
        <>
          <p>
            An order can have many drinks, and a drink can be in many orders. That's a <mark>many-to-many</mark> link.
          </p>
          <p>
            The table in the middle is often called a <mark>junction table</mark>. It can hold facts about the pair, like
            the quantity.
          </p>
        </>
      ),
      action: <Finished lesson="lesson-5" onRestart={restart} />,
    },
  };

  return (
    <Shell
      lesson="lesson-5"
      index={index}
      count={count}
      now={steps[p.step]}
      message={message}
      onBack={back}
      canvas={p.step === "quiz" ? "quiz" : design === "middle" ? "three" : "two"}
      tables={tables}
      links={links}
      checks={checks}
      onSolved={next}
    />
  );
}

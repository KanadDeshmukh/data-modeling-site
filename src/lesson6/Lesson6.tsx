import type { CanvasTable } from "../components/Canvas";
import { Choices } from "../components/Choices";
import { Finished, Shell, type Check, type StepView } from "../components/Shell";
import type { TableView } from "../components/TableCard";
import { DRINKS, money, simpleTable } from "../shop";
import { useLesson } from "../useLesson";

const STEPS = ["raise", "surprise", "fix", "sort", "done"] as const;
type Step = (typeof STEPS)[number];
type Fix = "never" | "copy" | "new";
const START = { raised: false, fix: null as Fix | null, sorted: 0 };

const LATTE = 2;
const NEW_PRICE = 500;
// Last week's order: two lattes and an espresso.
const ITEMS = [
  { order: 130, drink: LATTE, quantity: 2 },
  { order: 130, drink: 1, quantity: 1 },
];
const menuPrice = (id: number) => DRINKS.find((d) => d.id === id)!.cents;
const paid = ITEMS.reduce((sum, i) => sum + i.quantity * menuPrice(i.drink), 0);
const wrong = ITEMS.reduce((sum, i) => sum + i.quantity * (i.drink === LATTE ? NEW_PRICE : menuPrice(i.drink)), 0);

const FIXES: { id: Fix; text: string }[] = [
  { id: "never", text: "Never change a price" },
  { id: "copy", text: "Write the price paid on each order item" },
  { id: "new", text: "Add \"Latte (new)\" as another drink" },
];

const TITLES = ["Last week's receipt stays right", "New orders use the new price", "Latte is on the menu once"];
const results = (...rows: [boolean, string][]): Check[] =>
  rows.map(([ok, detail], i) => ({ id: String(i), ok, title: TITLES[i], detail }));
const RESULTS: Record<Fix, Check[]> = {
  never: results([true, `It still says ${money(paid)}.`], [false, "Milk costs more, and we lose money."], [true, "One latte, one row."]),
  new: results([true, `It still says ${money(paid)}.`], [true, `New lattes cost ${money(NEW_PRICE)}.`], [false, "Two lattes now, and a third next year."]),
  copy: results([true, `It still says ${money(paid)}.`], [true, `New lattes cost ${money(NEW_PRICE)}.`], [true, "One latte, one row."]),
};

// Is this copy a fact about that moment, or just a repeat?
const COPIES = [
  { text: "The customer's birthday, on every order", keep: false, why: "A birthday never depends on the order. Keep it once, in customers." },
  { text: "The address a parcel was sent to, on that delivery", keep: true, why: "Right! If they move house, that parcel still went to the old address." },
  { text: "Whether a drink has milk, on every order item", keep: false, why: "That's a fact about the drink. Keep it once, in drinks." },
  { text: "The discount given on one order, on that order", keep: true, why: "Right! It's what really happened that day, even if discounts change." },
];

export function Lesson6() {
  const { p, change, message, say, next, back, restart, index, count } = useLesson("lesson-6", STEPS, START);
  const checks =
    p.step === "fix"
      ? p.fix
        ? RESULTS[p.fix]
        : TITLES.map((title, i) => ({ id: String(i), ok: false, title, detail: "Pick a fix first." }))
      : undefined;
  const solved = p.fix === "copy";
  const card = COPIES[p.sorted];

  // ---------- Tables ----------

  const copying = p.step === "sort" || p.step === "done" || (p.step === "fix" && p.fix === "copy");
  const lattePrice =
    p.step === "raise" ? (p.raised ? NEW_PRICE : menuPrice(LATTE)) : p.step === "fix" && (p.fix === "never" || p.fix === "new") ? menuPrice(LATTE) : NEW_PRICE;
  const priceNow = (id: number) => (id === LATTE ? lattePrice : menuPrice(id));

  const drinkRows = DRINKS.map((d) => ({ id: d.id, name: d.name, cents: priceNow(d.id) }));
  if (p.step === "fix" && p.fix === "new") drinkRows.push({ id: 4, name: "Latte (new)", cents: NEW_PRICE });
  const drinks: TableView = {
    title: "drinks",
    heads: ["id", "name", "price"].map((name) => ({ name })),
    rows: drinkRows.map((d) => ({
      key: d.id,
      cells: [
        { text: String(d.id) },
        { text: d.name },
        {
          text: money(d.cents),
          marked: d.id === 4 || (d.id === LATTE && (p.step === "surprise" || p.raised) && d.cents === NEW_PRICE),
          label: `${d.name} costs ${money(d.cents)}. Change it`,
          onPress:
            p.step === "raise" && !p.raised
              ? () => (d.id === LATTE ? (say(""), change({ raised: true })) : say(`The ${d.name.toLowerCase()} stays the same. We want the latte.`))
              : undefined,
        },
      ],
    })),
  };

  const total = copying ? paid : ITEMS.reduce((sum, i) => sum + i.quantity * priceNow(i.drink), 0);
  const tables: CanvasTable[] = [
    { id: "drinks", x: 0, y: 0, view: drinks },
    {
      id: "items",
      x: 400,
      y: 0,
      view: simpleTable(
        "order items",
        ["order", "drink id", "quantity", ...(copying ? ["price paid"] : [])],
        ITEMS.map((i) => [i.order, i.drink, i.quantity, ...(copying ? [money(menuPrice(i.drink))] : [])]),
        (_, c) => c === 3,
      ),
    },
    {
      id: "receipt",
      x: 400,
      y: 250,
      view: simpleTable(
        "last week's receipt",
        ["order", "total", "really paid"],
        [[130, money(total), money(paid)]],
        (_, c) => c === 1 && total !== paid,
      ),
    },
  ];

  // ---------- Story ----------

  const steps: Record<Step, StepView> = {
    raise: {
      mood: p.raised ? "worried" : "happy",
      title: p.raised ? "Wait, look at the receipt!" : "Milk got expensive",
      body: p.raised ? (
        <p>I only changed the menu. Why did last week's receipt change too?</p>
      ) : (
        <>
          <p>
            A latte now costs <mark>{money(NEW_PRICE)}</mark>. Tap its price in drinks to change it.
          </p>
          <p>It's written in just one place, exactly as we learned. Easy!</p>
        </>
      ),
      action: <button className="go" onClick={next} disabled={!p.raised}>What happened?</button>,
    },
    surprise: {
      mood: "worried",
      title: "We changed the past",
      body: (
        <>
          <p>
            The receipt looks up the price in drinks. So now it says {money(wrong)}, but Mei paid {money(paid)}.
          </p>
          <p>
            Today's menu price and the price Mei paid <b>look like the same fact, but they're two different facts</b>.
          </p>
        </>
      ),
      action: <button className="go" onClick={next}>Let's fix it</button>,
    },
    fix: {
      mood: solved ? "proud" : p.fix ? "worried" : "happy",
      title: solved ? "Now history stays put" : "How do we keep old receipts right?",
      body: (
        <>
          <p>
            {solved
              ? "The menu price can change, and the price paid never does. It isn't a careless copy. It's a record of what happened."
              : "Pick a fix and see how it holds up."}
          </p>
          <Choices options={FIXES} picked={p.fix} onPick={(fix) => change({ fix })} />
        </>
      ),
      action: solved ? <button className="go" onClick={next}>Next</button> : null,
    },
    sort: {
      mood: card ? "happy" : "proud",
      title: card ? "Keep it, or is it just a repeat?" : "You can tell them apart",
      body: card ? (
        <>
          <p>
            <b>{card.text}.</b> Should we write it there?
          </p>
          <div className="choices">
            {[true, false].map((keep) => (
              <button
                key={String(keep)}
                onClick={() => {
                  if (keep === card.keep) {
                    say(card.why);
                    change({ sorted: p.sorted + 1 });
                  } else say("Think again: if the fact changes tomorrow, should this old row change with it?");
                }}
              >
                {keep ? "Yes, it's a record of that moment" : "No, it's just a repeat"}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p>The question to ask is: if this fact changes tomorrow, should the old rows change too? If not, keep a record.</p>
      ),
      action: card ? null : <button className="go" onClick={next}>Finish the lesson</button>,
    },
    done: {
      mood: "proud",
      title: "One fact, one place",
      body: (
        <>
          <p>
            Arranging tables so that each fact lives in one place is called <mark>normalization</mark>.
          </p>
          <p>It doesn't mean that a value can never appear twice. What was true back then is a fact of its own.</p>
        </>
      ),
      action: <Finished lesson="lesson-6" onRestart={restart} />,
    },
  };

  return (
    <Shell
      lesson="lesson-6"
      index={index}
      count={count}
      now={steps[p.step]}
      message={message}
      onBack={back}
      canvas="shop"
      tables={tables}
      links={[{ from: "drinks", to: "items", label: "" }]}
      checks={checks}
      onSolved={next}
    />
  );
}

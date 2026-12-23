import { useState, type FormEvent } from "react";
import type { CanvasLink, CanvasTable } from "../components/Canvas";
import { Finished, Shell, type StepView } from "../components/Shell";
import { useLesson } from "../useLesson";
import { FACTS, GOOD_ANSWER, checkLibrary, type DesignTable, type FactId } from "./library";

const STEPS = ["brief", "design", "done"] as const;
type Step = (typeof STEPS)[number];
const START = { tables: [] as DesignTable[], tested: false };

const Brief = () => (
  <ul>
    <li>We own books. Some books we have several copies of, and each copy has a barcode.</li>
    <li>A book can have more than one author, and authors write more than one book.</li>
    <li>Members borrow copies and bring them back. We want to keep every loan, even old ones.</li>
  </ul>
);

export function Lesson7() {
  const { p, change, message, say, next, back, restart, index, count } = useLesson("lesson-7", STEPS, START);
  const [name, setName] = useState("");
  const [fact, setFact] = useState<FactId | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const checks = checkLibrary(p.tables);
  const solved = checks.every((c) => c.ok);
  const waiting = FACTS.filter((f) => !p.tables.some((t) => t.facts.includes(f.id)));
  const nameOf = (id: string) => p.tables.find((t) => t.id === id)?.name ?? "";
  const update = (id: string, next: (t: DesignTable) => DesignTable) =>
    change({ tables: p.tables.map((t) => (t.id === id ? next(t) : t)) });

  // ---------- What the learner can do ----------

  function addTable(event: FormEvent) {
    event.preventDefault();
    const clean = name.trim().toLowerCase();
    if (!clean) return;
    if (p.tables.some((t) => t.name === clean)) return say(`You already have a table called ${clean}.`);
    const number = Math.max(0, ...p.tables.map((t) => Number(t.id.slice(1)))) + 1;
    change({ tables: [...p.tables, { id: `t${number}`, name: clean, facts: [], to: [] }] });
    setName("");
    say("");
  }

  function putFact(table: string) {
    if (!fact) return;
    update(table, (t) => ({ ...t, facts: [...t.facts, fact] }));
    setFact(null);
  }

  function addLink() {
    if (!from || !to) return;
    if (from === to) return say("Pick two different tables.");
    if (p.tables.find((t) => t.id === from)?.to.includes(to)) return say("Those are already linked that way.");
    update(from, (t) => ({ ...t, to: [...t.to, to] }));
    setFrom("");
    setTo("");
    say("");
  }

  function removeTable(id: string) {
    change({
      tables: p.tables.filter((t) => t.id !== id).map((t) => ({ ...t, to: t.to.filter((other) => other !== id) })),
    });
    if (from === id) setFrom("");
    if (to === id) setTo("");
  }

  // ---------- Tables ----------

  const editing = p.step === "design";
  const tables: CanvasTable[] = p.tables.map((t, i) => ({
    id: t.id,
    x: (i % 3) * 330,
    y: Math.floor(i / 3) * 310,
    view: {
      title: t.name,
      heads: [{ name: "columns" }],
      rows: [
        { key: "id", cells: [{ text: "id" }] },
        ...t.facts.map((f) => {
          const text = FACTS.find((x) => x.id === f)!.text;
          return {
            key: f,
            cells: [
              {
                text: editing ? `${text}  ×` : text,
                label: `Take ${text} out of ${t.name}`,
                onPress: editing ? () => update(t.id, (x) => ({ ...x, facts: x.facts.filter((y) => y !== f) })) : undefined,
              },
            ],
          };
        }),
        ...t.to.map((other) => ({
          key: `to-${other}`,
          cells: [
            {
              text: `points to ${nameOf(other)}${editing ? "  ×" : ""}`,
              marked: true,
              label: `Remove the link from ${t.name} to ${nameOf(other)}`,
              onPress: editing ? () => update(t.id, (x) => ({ ...x, to: x.to.filter((y) => y !== other) })) : undefined,
            },
          ],
        })),
      ],
      onRemove: editing ? () => removeTable(t.id) : undefined,
    },
  }));
  const links: CanvasLink[] = p.tables.flatMap((t) => t.to.map((other) => ({ from: t.id, to: other, label: "", arrow: true })));

  const options = p.tables.map((t) => (
    <option key={t.id} value={t.id}>{t.name}</option>
  ));

  // ---------- Story ----------

  const steps: Record<Step, StepView> = {
    brief: {
      mood: "happy",
      title: "You're the designer now",
      body: (
        <>
          <p>I'm taking a coffee break. My friend at the library needs a design, and I told them you're the one to ask.</p>
          <p>Here is what they said:</p>
          <Brief />
          <p>You start with an empty canvas. No hints this time!</p>
        </>
      ),
      action: <button className="go" onClick={next}>Start designing</button>,
    },
    design: {
      mood: solved && p.tested ? "proud" : "happy",
      title: solved && p.tested ? "It all works!" : "Design the library",
      body: (
        <>
          <details>
            <summary>What the library said</summary>
            <Brief />
          </details>

          <form className="tool" onSubmit={addTable}>
            <label htmlFor="table-name">Add a table</label>
            <div className="row">
              <input id="table-name" value={name} maxLength={24} placeholder="its name" autoComplete="off" onChange={(e) => setName(e.target.value)} />
              <button className="quiet">Add</button>
            </div>
          </form>

          {waiting.length > 0 && (
            <div className="tool">
              <b>Facts to place</b>
              <div className="chips">
                {waiting.map((f) => (
                  <button key={f.id} aria-pressed={fact === f.id} onClick={() => setFact(fact === f.id ? null : f.id)}>
                    {f.text}
                  </button>
                ))}
              </div>
              {fact && (
                <>
                  <p>{p.tables.length ? "Put it in:" : "Add a table first, then you can put it there."}</p>
                  <div className="chips">
                    {p.tables.map((t) => (
                      <button key={t.id} className="target" onClick={() => putFact(t.id)}>{t.name}</button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {p.tables.length > 1 && (
            <div className="tool">
              <b>Link two tables</b>
              <div className="sentence">
                <label htmlFor="link-from">Each row in</label>
                <select id="link-from" value={from} onChange={(e) => setFrom(e.target.value)}>
                  <option value="">pick a table</option>
                  {options}
                </select>
                <label htmlFor="link-to">points to one row in</label>
                <select id="link-to" value={to} onChange={(e) => setTo(e.target.value)}>
                  <option value="">pick a table</option>
                  {options}
                </select>
                <button className="quiet" onClick={addLink} disabled={!from || !to}>Link</button>
              </div>
            </div>
          )}
        </>
      ),
      action:
        solved && p.tested ? (
          <button className="go" onClick={next}>Finish the lesson</button>
        ) : (
          <>
            {!p.tested && (
              <button className="go" onClick={() => change({ tested: true })} disabled={!p.tables.length}>
                Test my design
              </button>
            )}
            {p.tested && <button className="quiet" onClick={() => change({ tables: GOOD_ANSWER })}>Show me an answer</button>}
          </>
        ),
    },
    done: {
      mood: "proud",
      title: "You did it on your own!",
      body: (
        <>
          <p>
            You went from a few sentences to a full <mark>data model</mark>: the tables, what's in them, and how they
            link.
          </p>
          <p>
            You found the things, gave each one an id, and put a table in the middle where both sides had many. That's
            what data modelers do.
          </p>
        </>
      ),
      action: <Finished lesson="lesson-7" onRestart={restart} />,
    },
  };

  return (
    <Shell
      lesson="lesson-7"
      index={index}
      count={count}
      now={steps[p.step]}
      message={message}
      onBack={back}
      canvas={p.step === "brief" ? "empty" : "library"}
      tables={p.step === "brief" ? [] : tables}
      links={p.step === "brief" ? [] : links}
      checks={editing && p.tested ? checks : undefined}
      onSolved={next}
    />
  );
}

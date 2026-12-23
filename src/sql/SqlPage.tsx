import { useEffect, useRef, useState } from "react";
import { Bean } from "../components/Bean";
import { Rich } from "../components/Rich";
import { Finished, LessonHeader, type StepView } from "../components/Shell";
import { TableCard, type TableView } from "../components/TableCard";
import { useLesson } from "../useLesson";
import { runSql } from "./client";
import type { Table, Task, Verdict } from "./engine";
import { JoinPicture } from "./JoinPicture";
import type { SqlLesson } from "./lessons";
import { OrderPicture } from "./OrderPicture";
import { TABLES } from "./shop.sql";

const START = { code: {} as Record<string, string>, solved: [] as string[] };
const MOST_ROWS = 200;

function toCard(title: string, table: Table): TableView {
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

/** Start each part of a query on its own line, except inside brackets. */
function inLines(sql: string) {
  let depth = 0;
  return sql.replace(/[()]|\s+(?=(FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|LEFT JOIN|JOIN|UNION)\b)/g, (part, _word, at: number) => {
    if (part === "(") depth++;
    if (part === ")") depth--;
    return part.trim() || depth > 0 || sql.slice(0, at).endsWith("LEFT") ? part : "\n";
  });
}

/** One SQL lesson: read the idea and run the example, solve the tasks, then finish. */
export function SqlPage({ lesson }: { lesson: SqlLesson }) {
  const steps = ["learn", ...lesson.tasks.map((_, i) => `task-${i}`), "done"];
  const { p, change, next, back, restart, index, count } = useLesson<string, typeof START>(lesson.id, steps, START);
  const [result, setResult] = useState<{ step: string; title: string; verdict: Verdict; peek: boolean } | null>(null);
  const [goal, setGoal] = useState<{ step: string; table: Table } | null>(null);
  const results = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [helped, setHelped] = useState<{ step: string; answer: boolean } | null>(null);

  const step = p.step;
  const task = lesson.tasks[index - 1];
  const code = p.code[step] ?? (task ? task.start ?? "" : lesson.example);
  const setCode = (text: string) => change({ code: { ...p.code, [step]: text } });
  const shown = result?.step === step ? result : null;
  const help = helped?.step === step ? helped : null;
  const solved = p.solved.includes(step);
  const verdict = shown && !shown.peek ? shown.verdict : null;

  // On a phone the answer can land below the screen, so bring it into view.
  useEffect(() => {
    if (shown) results.current?.scrollIntoView({ block: "nearest" });
  }, [shown]);

  async function run() {
    if (busy || !code.trim()) return;
    setBusy(true);
    const verdict = await runSql(code, task);
    setBusy(false);
    setResult({ step, title: task?.verify ? "after your change" : "result", verdict, peek: false });
    if (verdict.ok && !p.solved.includes(step)) change({ solved: [...p.solved, step] });
  }

  /** Look at something without touching the learner's own SQL. */
  async function peek(title: string, sql: string) {
    if (busy) return;
    setBusy(true);
    const verdict = await runSql(sql);
    setBusy(false);
    setResult({ step, title, verdict: { table: verdict.table, error: verdict.error }, peek: true });
  }

  /** Show the rows a task is asking for, next to the learner's own result. */
  async function showGoal(task: Task) {
    if (busy) return;
    setBusy(true);
    const { table } = await runSql(task.answer, task);
    setBusy(false);
    if (table) setGoal({ step, table });
  }

  function view(): StepView {
    if (step === "learn") {
      return {
        mood: "happy",
        title: lesson.title,
        body: lesson.idea.map((text) => <p key={text}><Rich>{text}</Rich></p>),
        action: <button className={verdict ? "go" : "quiet"} onClick={next}>{verdict ? "Now your turn" : "Skip to the tasks"}</button>,
      };
    }
    if (task) {
      return {
        mood: verdict?.ok ? "proud" : verdict ? "worried" : "happy",
        title: solved ? "You did it!" : verdict ? "Not yet, keep going" : `Your turn, ${index} of ${lesson.tasks.length}`,
        body: (
          <>
            <p><Rich>{task.ask}</Rich></p>
            {help && <p className="hint"><Rich>{task.hint}</Rich></p>}
            {help?.answer && (
              <>
                <p>Here's one way to do it. Type it in and see what each part does.</p>
                <pre>{inLines(task.answer)}</pre>
              </>
            )}
          </>
        ),
        action: (
          <>
            {solved && <button className="go" onClick={next}>Next</button>}
            {!help && !solved && <button className="quiet" onClick={() => setHelped({ step, answer: false })}>Give me a hint</button>}
            {(help || solved) && !help?.answer && (
              <button className="quiet" onClick={() => setHelped({ step, answer: true })}>Show me an answer</button>
            )}
          </>
        ),
      };
    }
    return {
      mood: "proud",
      title: "Lesson done",
      body: (
        <>
          {lesson.word && (
            <p>
              <mark>{lesson.word.word}</mark> <Rich>{lesson.word.meaning}</Rich>
            </p>
          )}
          <p>You can keep playing with the database here for as long as you like.</p>
        </>
      ),
      action: <Finished lesson={lesson.id} onRestart={restart} />,
    };
  }

  const now = view();
  return (
    <div className="lesson">
      <LessonHeader lesson={lesson.id} index={index} count={count} />
      <main className="sql">
        <section className="story">
          <Bean mood={now.mood} />
          <div className="bubble">
            <h2>{now.title}</h2>
            {now.body}
          </div>
          <div className="actions after">
            {now.action}
            {index > 0 && step !== "done" && <button className="back" onClick={back}>Back</button>}
          </div>
        </section>

        <section className="bench" aria-label="SQL">
          {step === "learn" && lesson.picture === "joins" && <JoinPicture />}
          {step === "learn" && lesson.picture === "order" && <OrderPicture />}

          <div className="editor">
            <label htmlFor="code">{step === "learn" ? "Run this example, then change it" : "Write your SQL"}</label>
            <textarea
              id="code"
              rows={Math.max(5, code.split("\n").length + 1)}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  void run();
                }
              }}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
            />
            <div className="actions">
              <button className="go" onClick={run} disabled={busy || !code.trim()}>{busy ? "Running…" : "Run"}</button>
              {task && (
                <button className="quiet" onClick={() => showGoal(task)} disabled={busy}>
                  Show the result I need
                </button>
              )}
              {step !== "done" && p.code[step] !== undefined && (
                <button className="back" onClick={() => setCode(task ? task.start ?? "" : lesson.example)}>Reset</button>
              )}
            </div>
          </div>

          <div className="result" aria-live="polite" ref={results}>
            {verdict?.ok && <p className="hand">That's right!</p>}
            {verdict?.ok && <button className="go small-only" onClick={next}>Next</button>}
            {verdict?.say && <p className="hand">{verdict.say}</p>}
            {shown?.verdict.error && <p className="problem"><b>That didn't run.</b> {shown.verdict.error}</p>}
            {step === "learn" && verdict?.table && <p className="hand"><Rich>{lesson.notice}</Rich></p>}
            {(shown?.verdict.table || goal?.step === step) && (
              <div className="cards">
                {shown?.verdict.table && <TableCard {...toCard(shown.title, shown.verdict.table)} />}
                {goal?.step === step && <TableCard {...toCard("the result you need", goal.table)} />}
              </div>
            )}
            {verdict && !verdict.table && !verdict.error && !task && <p className="hand">That worked. It didn't return any rows.</p>}
          </div>

          <div className="tables">
            <h2>The shop's tables</h2>
            <ul>
              {Object.entries(TABLES).map(([name, columns]) => (
                <li key={name}>
                  <button onClick={() => peek(name, `SELECT * FROM ${name}`)} disabled={busy} aria-label={`Look inside ${name}`}>{name}</button>
                  <span>{columns.join(", ")}</span>
                </li>
              ))}
            </ul>
            <p>Tap a name to look inside. The shop starts fresh every time you press Run, so you can't break anything.</p>
          </div>
        </section>
      </main>
    </div>
  );
}

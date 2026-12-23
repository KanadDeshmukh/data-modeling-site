import { useState } from "react";
import { Bean } from "../components/Bean";
import { ALL_LESSONS, COURSE, findLesson, stageOf, WORDS } from "../course";
import { finishedLessons } from "../storage";

const FILTERS = { all: "Everything", design: "Only design", sql: "Only SQL" };
type Filter = keyof typeof FILTERS;

export function Home() {
  const [filter, setFilter] = useState<Filter>("all");
  const finished = finishedLessons();
  const isDone = (l: { id: string }) => finished.includes(l.id);
  const done = ALL_LESSONS.filter(isDone).length;
  const upNext = ALL_LESSONS.find((l) => !isDone(l));
  const stageNow = upNext && stageOf(upNext.id);

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>Fix messy tables. Learn data modeling and SQL.</h1>
          <p>
            Data modeling is deciding which tables you need, what goes in each one, and how they link. Bean's coffee shop
            could really use your help.
          </p>
          <a className="go" href={`#${upNext?.id ?? "lesson-1"}`}>
            {!upNext ? "Play it all again" : done ? `Carry on with ${upNext.label}` : "Start lesson 1"}
          </a>
          <p className="small">Free. No sign-up, and nothing to install.</p>
        </div>
        <Bean mood="happy" />
      </section>

      <section className="band" aria-labelledby="path">
        <h2 id="path">Your path, from beginner to professional</h2>
        <p className="lead">
          {done ? `You've finished ${done} of ${ALL_LESSONS.length} lessons. ` : `${ALL_LESSONS.length} short lessons, easy ones first. `}
          I suggest this order, but you can start anywhere.
        </p>
        <div className="chips" role="group" aria-label="Which lessons to show">
          {(Object.keys(FILTERS) as Filter[]).map((f) => (
            <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{FILTERS[f]}</button>
          ))}
        </div>

        <ol className="stages">
          {COURSE.map((stage, i) => {
            if (filter !== "all" && stage.kind !== filter) return null;
            const count = stage.lessons.filter(isDone).length;
            return (
              <li key={stage.id}>
                <details open={stage === stageNow}>
                  <summary>
                    <span className={count === stage.lessons.length ? "number on" : "number"}>{i + 1}</span>
                    <span>
                      <b>{stage.title}</b>
                      {stage.about}
                    </span>
                    <span className="hand">{stage === stageNow ? "you're here" : count === stage.lessons.length ? "done!" : ""}</span>
                    <span className="count">{count} of {stage.lessons.length}</span>
                  </summary>
                  <p className="why">{stage.why}</p>
                  <ol className="lessons">
                    {stage.lessons.map((l) => (
                      <li key={l.id}>
                        <a href={`#${l.id}`}>
                          <span className={isDone(l) ? "number on" : "number"}>{l.id.split("-")[1]}</span>
                          <span>
                            <b>{l.title}</b>
                            {l.about}
                          </span>
                          {isDone(l) && <span className="hand">done!</span>}
                        </a>
                      </li>
                    ))}
                  </ol>
                </details>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="band" id="words" aria-labelledby="words-title">
        <h2 id="words-title">Word list</h2>
        <dl>
          {WORDS.map((w) => (
            <div key={w.word}>
              <dt>{w.word}</dt>
              <dd>
                {w.meaning} <a href={`#${w.lesson}`}>{findLesson(w.lesson).label}</a>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <footer>
        Every person, order and phone number here is made up. Your progress and your SQL stay in this browser. The SQL
        lessons use SQLite, and other databases differ in small ways.
      </footer>
    </div>
  );
}

import { useState } from "react";
import { Bean } from "../components/Bean";
import { Drawing } from "../components/Drawing";
import { Scene } from "../components/Scene";
import { ALL_LESSONS, COURSE, findLesson, nextLesson, stageOf, WORDS } from "../course";
import { CHAPTERS, minutes } from "../reading/chapters";
import { finishedLessons, lastLesson, read } from "../storage";
import { wordsMet } from "./Practice";

const FILTERS = { all: "Everything", design: "Only design", sql: "Only SQL" };
type Filter = keyof typeof FILTERS;

export function Home() {
  const [filter, setFilter] = useState<Filter>("all");
  const finished = finishedLessons();
  const isDone = (l: { id: string }) => finished.includes(l.id);
  const done = ALL_LESSONS.filter(isDone).length;
  const isStarted = (l: { id: string }) => !isDone(l) && !["story", "learn", undefined].includes(read<{ step?: string }>(l.id)?.step);

  // Carry on from the lesson they opened last, then the one after it, then the first one left.
  const last = ALL_LESSONS.find((l) => l.id === lastLesson());
  const after = last && nextLesson(last.id);
  const upNext = [last, after].find((l) => l && !isDone(l)) ?? ALL_LESSONS.find((l) => !isDone(l));
  const returning = done > 0 || !!last;
  const stageNow = upNext && stageOf(upNext.id);

  return (
    <div className="page">
      <section className={returning ? "hero compact" : "hero"}>
        <div>
          {returning && upNext ? (
            <>
              <h1>Welcome back!</h1>
              <p>
                Next is <b>{upNext.label}: {upNext.title}</b>. {upNext.about}
              </p>
            </>
          ) : (
            <>
              <h1>Fix messy tables. Learn data modeling and SQL.</h1>
              <p>
                Data modeling is deciding which tables you need, what goes in each one, and how they link. Bean's coffee
                shop could really use your help.
              </p>
            </>
          )}
          <a className="go" href={`#${upNext?.id ?? "lesson-1"}`}>
            {!upNext ? "Play it all again" : returning ? "Carry on" : "Start lesson 1"}
          </a>
          <p className="small">
            {returning ? (
              <>Your place is saved in this browser. <a href="#progress">Take it to another device</a></>
            ) : (
              "Free. No sign-up, and nothing to install. Your place is saved as you go."
            )}
          </p>
        </div>
        <Scene />
      </section>

      <section className="band" aria-labelledby="path">
        <h2 id="path">Your path, from beginner to professional</h2>
        <p className="lead">
          {done ? `You've finished ${done} of ${ALL_LESSONS.length} lessons. ` : `${ALL_LESSONS.length} short lessons, easy ones first. `}
          I suggest this order, but you can start anywhere.
        </p>
        <ul className="doors">
          <li>
            <a href="#read">
              <Drawing of="book" />
              <span><b>Read it like a book</b>{CHAPTERS.length} short chapters</span>
            </a>
          </li>
          <li>
            <a href="#sql">
              <Drawing of="code" />
              <span><b>All of SQL on one page</b>Search it, copy it, try it</span>
            </a>
          </li>
          <li>
            <a href={wordsMet().length > 0 ? "#practice" : "#playground"}>
              <Drawing of={wordsMet().length > 0 ? "cards" : "sql-a"} />
              {wordsMet().length > 0 ? (
                <span><b>Practice your words</b>Two minutes, five questions</span>
              ) : (
                <span><b>SQL playground</b>Write anything, break nothing</span>
              )}
            </a>
          </li>
        </ul>
        <div className="chips" role="group" aria-label="Which lessons to show">
          {(Object.keys(FILTERS) as Filter[]).map((f) => (
            <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{FILTERS[f]}</button>
          ))}
        </div>

        <ol className="stages">
          {COURSE.map((stage) => {
            if (filter !== "all" && stage.kind !== filter) return null;
            const chapter = CHAPTERS.find((c) => c.stage === stage.id)!;
            const count = stage.lessons.filter(isDone).length;
            return (
              <li key={stage.id} className={stage === stageNow ? "now" : ""}>
                <details open={stage === stageNow}>
                  <summary>
                    <Drawing of={stage.id} />
                    <span>
                      <b>{stage.title}</b>
                      {stage.about}
                    </span>
                    <span className="hand">{stage === stageNow ? "you're here" : count === stage.lessons.length ? "done!" : ""}</span>
                    <span className="count">
                      {count} of {stage.lessons.length}
                      <progress value={count} max={stage.lessons.length} aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="why">{stage.why}</p>
                  <p className="chapter">
                    <a href={`#${chapter.id}`}>Read the chapter: {chapter.title}</a> ({minutes(chapter)} min)
                  </p>
                  <ol className="lessons">
                    {stage.lessons.map((l) => (
                      <li key={l.id}>
                        <a href={`#${l.id}`} className={l === upNext ? "up-next" : ""}>
                          <span className={isDone(l) ? "number on" : "number"}>{l.label.replace(/^SQL practice /, "P").replace(/^\D+(?=\d)/, (words) => (words === "P" ? "P" : ""))}</span>
                          <span>
                            <b>{l.title}</b>
                            {l.about}
                          </span>
                          {(l === upNext || isStarted(l)) && <span className="hand">{l === upNext ? "up next" : "started"}</span>}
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

      <section className="band words" id="words" aria-labelledby="words-title">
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
        <Bean mood="proud" />
        <p>
        Every person, order and phone number here is made up. <a href="#progress">Your progress</a> and your SQL stay in this
        browser. The SQL lessons use SQLite, and other databases differ in small ways. Found a mistake, or got stuck?{" "}
        <a href="https://github.com/KanadDeshmukh/data-modeling-site/issues/new">Tell us on GitHub</a> (needs a GitHub
        account).
        </p>
      </footer>
    </div>
  );
}

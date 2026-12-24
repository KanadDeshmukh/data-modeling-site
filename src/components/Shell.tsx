import type { ReactNode } from "react";
import { findLesson, nextLesson, stageOf } from "../course";
import { CHAPTERS } from "../reading/chapters";
import { Bean, type Mood } from "./Bean";
import { Confetti } from "./Confetti";
import { Canvas, type CanvasLink, type CanvasTable } from "./Canvas";

export type Check = { id: string; ok: boolean; title: string; detail: string; /** Nothing to test yet. */ waiting?: boolean };
export type StepView = { mood: Mood; title: string; body: ReactNode; action: ReactNode };

type Props = {
  lesson: string;
  index: number;
  count: number;
  now: StepView;
  message?: string;
  onBack: () => void;
  /** Change this to start the canvas afresh with a new set of tables. */
  canvas: string;
  tables: CanvasTable[];
  links?: CanvasLink[];
  checks?: Check[];
  /** Small screens repeat the "next" button under the results once every check passes. */
  onSolved?: () => void;
};

/** The bar at the top of a lesson. */
export function LessonHeader({ lesson, index, count }: { lesson: string; index: number; count: number }) {
  const { label, title } = findLesson(lesson);
  return (
    <header>
      <a className="home" href="#home">All lessons</a>
      <h1>
        {label}<span>: {title}</span>
      </h1>
      <div className="progress" role="img" aria-label={`Step ${index + 1} of ${count}`}>
        {Array.from({ length: count }, (_, i) => (
          <i key={i} className={i <= index ? "on" : ""} />
        ))}
      </div>
    </header>
  );
}

/** The frame every design lesson shares: Bean's story, the canvas, and the design tests. */
export function Shell({ lesson, index, count, now, message, onBack, canvas, tables, links, checks, onSolved }: Props) {
  return (
    <div className="lesson">
      <LessonHeader lesson={lesson} index={index} count={count} />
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
            {index > 0 && index < count - 1 && <button className="back" onClick={onBack}>Back</button>}
          </div>
        </section>

        <section className="canvas" aria-label="Canvas">
          <Canvas key={canvas} tables={tables} links={links} />
        </section>

        {checks && (
          <section className="checks" aria-label="Testing your design">
            <h2>{checks[0].waiting ? "What your design must handle" : "Testing your design"}</h2>
            <ul aria-live="polite">
              {checks.map((c) => (
                <li key={c.id} className={c.waiting ? "waiting" : c.ok ? "ok" : ""}>
                  <svg viewBox="0 0 24 24" role="img" aria-label={c.waiting ? "Not tested yet" : c.ok ? "Works" : "Problem"}>
                    <circle cx="12" cy="12" r="10.5" />
                    {!c.waiting && <path d={c.ok ? "M7 12.5l3.5 3.5L17 8.5" : "M8.5 8.5l7 7M15.5 8.5l-7 7"} />}
                  </svg>
                  <span>
                    <b>{c.title}</b>
                    {c.detail}
                  </span>
                </li>
              ))}
            </ul>
            {onSolved && checks.every((c) => c.ok) && (
              <button className="go small-only" onClick={onSolved}>Next</button>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

/** Buttons at the end of a lesson. */
export function Finished({ lesson, onRestart }: { lesson: string; onRestart: () => void }) {
  const next = nextLesson(lesson);
  const stage = next && stageOf(next.id);
  const chapter = CHAPTERS.find((c) => c.stage === stageOf(lesson).id)!;
  return (
    <>
      <Confetti />
      {stage && stage !== stageOf(lesson) && (
        <p className="suggest">
          You finished a whole part! Next I suggest <b>{stage.title}</b>. {stage.why}
        </p>
      )}
      {next ? (
        <a className="go" href={`#${next.id}`}>{next.label}: {next.title}</a>
      ) : (
        <a className="go" href="#home">See all lessons</a>
      )}
      <button className="quiet" onClick={onRestart}>Start again</button>
      <p className="suggest">
        Want the longer story? <a href={`#${chapter.id}`}>Read "{chapter.title}"</a>
      </p>
    </>
  );
}

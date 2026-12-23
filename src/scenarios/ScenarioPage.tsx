import { Choices } from "../components/Choices";
import { Finished, Shell, type Check, type StepView } from "../components/Shell";
import { useLesson } from "../useLesson";
import { linksOf, place } from "./layout";
import type { Scenario } from "./lessons";

const START = { picks: {} as Record<string, number>, quiz: null as number | null };

/** Plays any lesson from scenarios/lessons.ts: a story, one or more decisions, a quick question, and the end. */
export function ScenarioPage({ lesson }: { lesson: Scenario }) {
  const id = `lesson-${lesson.id}`;
  const steps = ["story", ...lesson.decisions.map((_, i) => `decision-${i}`), ...(lesson.quiz ? ["quiz"] : []), "done"];
  const { p, change, message, next, back, restart, index, count } = useLesson<string, typeof START>(id, steps, START);

  const round = lesson.decisions.findIndex((_, i) => p.step === `decision-${i}`);
  const decision = lesson.decisions[round];
  const picked = decision?.options[p.picks[round]];
  const solved = !!picked?.results.every(([ok]) => ok);

  let grids = lesson.decisions[0].tables;
  if (decision) grids = picked?.tables ?? decision.tables;
  else if (p.step !== "story") {
    // After the decisions, keep showing the design that worked.
    const last = lesson.decisions.at(-1)!;
    grids = last.options.find((o) => o.results.every(([ok]) => ok))?.tables ?? last.tables;
  }

  const checks = decision?.tests.map((title, i): Check => {
    const [ok, detail] = picked?.results[i] ?? [false, "Pick an idea first."];
    return { id: String(i), ok, title, detail };
  });

  function view(): StepView {
    if (decision) {
      return {
        mood: solved ? "proud" : picked ? "worried" : "happy",
        title: solved ? "That holds up!" : picked ? "Hmm, not quite" : decision.title,
        body: (
          <>
            <p>{solved ? decision.why : picked ? `Look at what goes wrong in the tests. ${decision.ask}` : decision.ask}</p>
            <Choices
              options={decision.options.map((o, i) => ({ id: String(i), text: o.text }))}
              picked={picked ? String(p.picks[round]) : null}
              onPick={(option) => change({ picks: { ...p.picks, [round]: Number(option) } })}
            />
          </>
        ),
        action: solved ? <button className="go" onClick={next}>Next</button> : null,
      };
    }
    if (p.step === "story") {
      return {
        mood: "worried",
        title: lesson.title,
        body: lesson.story.map((text) => <p key={text}>{text}</p>),
        action: <button className="go" onClick={next}>Let's fix it</button>,
      };
    }
    if (p.step === "quiz" && lesson.quiz) {
      const right = p.quiz !== null && !!lesson.quiz.options[p.quiz].right;
      return {
        mood: right ? "proud" : "happy",
        title: "Quick question",
        body: (
          <>
            <p>{lesson.quiz.ask}</p>
            <Choices
              options={lesson.quiz.options.map((o, i) => ({ id: String(i), text: o.text, reply: o.reply }))}
              picked={p.quiz === null ? null : String(p.quiz)}
              onPick={(option) => change({ quiz: Number(option) })}
            />
          </>
        ),
        action: right ? <button className="go" onClick={next}>Finish the lesson</button> : null,
      };
    }
    return {
      mood: "proud",
      title: "You've got it",
      body: (
        <>
          <p>
            <mark>{lesson.word.word}</mark> {lesson.word.meaning}
          </p>
          <p>{lesson.end}</p>
          {lesson.sql && (
            <details>
              <summary>See it in SQL</summary>
              <pre>{lesson.sql}</pre>
            </details>
          )}
        </>
      ),
      action: <Finished lesson={id} onRestart={restart} />,
    };
  }

  return (
    <Shell
      lesson={id}
      index={index}
      count={count}
      now={view()}
      message={message}
      onBack={back}
      canvas={grids.map((g) => g.title + g.columns).join("|")}
      tables={place(grids)}
      links={linksOf(grids)}
      checks={checks}
      onSolved={next}
    />
  );
}

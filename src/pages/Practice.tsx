import { useState } from "react";
import { Bean } from "../components/Bean";
import { findLesson, WORDS } from "../course";
import { finishedLessons } from "../storage";

type Word = (typeof WORDS)[number];
type Question = { word: Word; options: Word[] };

const ROUND = 5;

function shuffle<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Words from lessons the learner has finished. */
export function wordsMet(): Word[] {
  const finished = finishedLessons();
  return WORDS.filter((w) => finished.includes(w.lesson));
}

function newRound(): Question[] {
  const met = wordsMet();
  return shuffle(met).slice(0, ROUND).map((word) => {
    // Wrong options come from words they've met too, as far as there are enough.
    const others = [...shuffle(met), ...shuffle(WORDS.filter((w) => !met.includes(w)))].filter((w) => w !== word);
    return { word, options: shuffle([word, ...others.slice(0, 3)]) };
  });
}

/** Five quick questions. A missed one comes back at the end of the round. */
export function Practice() {
  const [round, setRound] = useState(newRound);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const question = round[at];

  if (round.length === 0) {
    return (
      <div className="page small-page">
        <Bean mood="happy" />
        <h1>Nothing to practice yet</h1>
        <p>Finish a lesson first, and its words will turn up here.</p>
        <a className="go" href="#home">See all lessons</a>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="page small-page">
        <Bean mood="proud" />
        <h1>{missed.length ? "Good practice!" : "All right first time!"}</h1>
        {missed.length > 0 && (
          <>
            <p>These are worth another look:</p>
            <ul>
              {WORDS.filter((w) => missed.includes(w.word)).map((w) => (
                <li key={w.word}>
                  <b>{w.word}</b> <a href={`#${w.lesson}`}>{findLesson(w.lesson).label}</a>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="actions">
          <button
            className="go"
            onClick={() => {
              setRound(newRound());
              setAt(0);
              setPicked(null);
              setMissed([]);
            }}
          >
            Five more
          </button>
          <a href="#home">All lessons</a>
        </div>
      </div>
    );
  }

  const right = picked === question.word.word;
  function pick(word: string) {
    setPicked(word);
    if (word !== question.word.word && !missed.includes(question.word.word)) {
      setMissed([...missed, question.word.word]);
      setRound([...round, question]);
    }
  }

  return (
    <div className="page small-page">
      <a className="home" href="#home">All lessons</a>
      <h1>Which word is it?</h1>
      <p className="count">{at + 1} of {round.length}</p>
      <p className="meaning">{question.word.meaning}</p>
      <div className="choices">
        {question.options.map((o) => (
          <button key={o.word} aria-pressed={picked === o.word} onClick={() => pick(o.word)} disabled={right}>{o.word}</button>
        ))}
      </div>
      <p className="message" aria-live="polite">
        {right ? "That's it!" : picked && `${picked} means something else: ${WORDS.find((w) => w.word === picked)!.meaning}`}
      </p>
      <button className="go" disabled={!right} onClick={() => { setAt(at + 1); setPicked(null); }}>Next</button>
    </div>
  );
}

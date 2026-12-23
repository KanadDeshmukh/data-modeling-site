import { Bean } from "../components/Bean";
import { LATER, LESSONS, WORDS } from "../lessons";
import { finishedLessons } from "../storage";

export function Home() {
  const finished = finishedLessons();
  const upNext = LESSONS.find((l) => !finished.includes(l.id));
  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>Fix messy tables. Learn data modeling.</h1>
          <p>
            Data modeling is deciding which tables you need, what goes in each one, and how they link. Bean's coffee shop
            could really use your help.
          </p>
          <a className="go" href={upNext ? `#lesson-${upNext.id}` : "#lesson-1"}>
            {!upNext ? "Play it all again" : finished.length ? `Carry on with lesson ${upNext.id}` : "Start lesson 1"}
          </a>
          <p className="small">Free. No sign-up, and nothing to install.</p>
        </div>
        <Bean mood="happy" />
      </section>

      <section className="band" aria-labelledby="level-1">
        <h2 id="level-1">Level 1: Beginner</h2>
        <ol className="lessons">
          {LESSONS.map((l) => (
            <li key={l.id}>
              <a href={`#lesson-${l.id}`}>
                <span className={finished.includes(l.id) ? "number on" : "number"}>{l.id}</span>
                <span>
                  <b>{l.title}</b>
                  {l.problem}
                </span>
                {finished.includes(l.id) && <span className="hand">done!</span>}
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="band" aria-labelledby="later">
        <h2 id="later">Still to come</h2>
        <ul className="later">
          {LATER.map((l) => (
            <li key={l.level}>
              <b>Level {l.level}: {l.title}</b>
              {l.about}
            </li>
          ))}
        </ul>
      </section>

      <section className="band" id="words" aria-labelledby="words-title">
        <h2 id="words-title">Word list</h2>
        <dl>
          {WORDS.map((w) => (
            <div key={w.word}>
              <dt>{w.word}</dt>
              <dd>
                {w.meaning} <a href={`#lesson-${w.lesson}`}>Lesson {w.lesson}</a>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <footer>Every person, order and phone number here is made up. Your progress stays in this browser.</footer>
    </div>
  );
}

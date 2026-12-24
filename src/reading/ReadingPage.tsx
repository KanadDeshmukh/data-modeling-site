import { Drawing } from "../components/Drawing";
import { Rich } from "../components/Rich";
import { TableCard } from "../components/TableCard";
import { COURSE } from "../course";
import type { Grid } from "../scenarios/lessons";
import { simpleTable } from "../shop";
import { CHAPTERS, minutes, type Block, type Chapter } from "./chapters";

const Table = ({ grid }: { grid: Grid }) => <TableCard {...simpleTable(grid.title, grid.columns, grid.rows)} />;

function Part({ block }: { block: Block }) {
  if (typeof block === "string") return <p><Rich>{block}</Rich></p>;
  if ("table" in block) return <Table grid={block.table} />;
  if ("list" in block) return <ul>{block.list.map((item) => <li key={item}><Rich>{item}</Rich></li>)}</ul>;
  if ("note" in block) return <p className="aside"><Rich>{block.note}</Rich></p>;
  if ("build" in block) return <pre>{block.build}</pre>;
  return (
    <>
      <pre>{block.sql}</pre>
      {block.result && <Table grid={block.result} />}
    </>
  );
}

/** One chapter, laid out for comfortable reading. */
export function ReadingPage({ chapter }: { chapter: Chapter }) {
  const at = CHAPTERS.indexOf(chapter);
  const next = CHAPTERS[at + 1];
  const stage = COURSE.find((s) => s.id === chapter.stage)!;
  const first = stage.lessons[0];
  return (
    <div className="page">
      <article className="reading">
        <div className="top">
          <nav>
            <a href="#read">All chapters</a>
            <a href="#home">All lessons</a>
          </nav>
          <Drawing of={chapter.stage} />
          <p className="count">Chapter {at + 1} of {CHAPTERS.length}, about {minutes(chapter)} minutes</p>
          <h1>{chapter.title}</h1>
          <p className="intro">{chapter.intro}</p>
        </div>

        {chapter.sections.map((s) => (
          <section key={s.heading}>
            <h2>{s.heading}</h2>
            {s.blocks.map((b, i) => <Part key={i} block={b} />)}
          </section>
        ))}

        <section>
          <h2>Check yourself</h2>
          <p>Answer in your head first, then open it.</p>
          {chapter.check.map((q) => (
            <details key={q.ask}>
              <summary><Rich>{q.ask}</Rich></summary>
              <p><Rich>{q.answer}</Rich></p>
            </details>
          ))}
        </section>

        <div className="actions">
          <a className="go" href={`#${first.id}`}>Try it: {first.title}</a>
          {next && <a href={`#${next.id}`}>Keep reading: {next.title}</a>}
        </div>
      </article>
    </div>
  );
}

/** The list of chapters, like the contents page of a book. */
export function ContentsPage() {
  return (
    <div className="page">
      <div className="reading">
        <div className="top">
          <nav>
            <a href="#home">All lessons</a>
          </nav>
          <Drawing of="book" />
          <h1>Read it like a book</h1>
          <p className="intro">
            {CHAPTERS.length} short chapters in plain language, about {CHAPTERS.reduce((sum, c) => sum + minutes(c), 0)} minutes in all.
            Read one before its lessons, after them, or straight through.
          </p>
        </div>
        <ol className="lessons">
          {CHAPTERS.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`}>
                <Drawing of={c.stage} />
                <span>
                  <b>{c.title}</b>
                  {COURSE.find((s) => s.id === c.stage)!.title}
                </span>
                <span className="count">{minutes(c)} min</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

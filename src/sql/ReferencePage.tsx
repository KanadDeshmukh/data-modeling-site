import { useState } from "react";
import { Drawing } from "../components/Drawing";
import { findLesson } from "../course";
import { DIALECTS, REFERENCE } from "./reference";

/** Every kind of SQL on one page, with a search box. */
export function ReferencePage() {
  const [search, setSearch] = useState("");
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = REFERENCE.map((g) => ({
    ...g,
    entries: g.entries.filter((e) => {
      const text = `${g.title} ${e.want} ${e.code} ${findLesson(e.lesson).title}`.toLowerCase();
      return words.every((w) => text.includes(w));
    }),
  })).filter((g) => g.entries.length > 0);

  return (
    <div className="page">
      <div className="reference">
        <div className="top">
          <nav>
            <a href="#home">All lessons</a>
            <a href="#read">All chapters</a>
          </nav>
          <Drawing of="code" />
          <h1>All of SQL on one page</h1>
          <p className="intro">
            Find what you want to do, copy the pattern, or open it and change it. Want to start from nothing?{" "}
            <a href="#playground">Open the playground</a>
          </p>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search, for example: join" aria-label="Search all of SQL" />
        </div>

        <div aria-live="polite">
          {groups.length === 0 && <p className="hand none">Nothing here for "{search}". Try a shorter word.</p>}
        </div>
        {groups.map((g) => (
          <section key={g.title}>
            <h2>{g.title}</h2>
            <ul>
              {g.entries.map((e) => (
                <li key={e.want}>
                  <h3>{e.want}</h3>
                  <pre>{e.code}</pre>
                  <p>
                    <a href={`#playground=${encodeURIComponent(e.code)}`}>Try it</a>
                    <a href={`#${e.lesson}`}>{findLesson(e.lesson).label}: {findLesson(e.lesson).title}</a>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {!search && (
          <section>
            <h2>The same thing in other databases</h2>
            <p>This site uses SQLite. Most SQL is the same everywhere, and these are the differences you'll meet first.</p>
            <div className="wide-table" tabIndex={0} role="region" aria-label="SQL in other databases">
              <table>
                <thead>
                  <tr>{DIALECTS.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {DIALECTS.rows.map(([job, ...ways]) => (
                    <tr key={job}>
                      <th scope="row">{job}</th>
                      {ways.map((w, i) => <td key={i}><code>{w}</code></td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

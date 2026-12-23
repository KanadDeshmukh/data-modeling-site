import { useEffect, useState } from "react";
import { TableCard } from "../components/TableCard";
import { read, write } from "../storage";
import { runSql } from "./client";
import type { Verdict } from "./engine";
import { TableList, toCard } from "./TableList";

function decode(code: string) {
  try {
    return decodeURIComponent(code);
  } catch {
    return "";
  }
}

/** Write any SQL you like, with no tasks. Can be opened with code already in it. */
export function PlaygroundPage({ code: given }: { code: string }) {
  const [code, setCode] = useState(() => decode(given) || read<string>("playground") || "SELECT *\nFROM drinks;");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ title: string; verdict: Verdict } | null>(null);

  // Only remember what they wrote themselves, not an example they opened.
  useEffect(() => {
    if (!given) write("playground", code);
  }, [given, code]);

  async function run(title: string, sql: string) {
    if (busy || !sql.trim()) return;
    setBusy(true);
    const verdict = await runSql(sql);
    setBusy(false);
    setResult({ title, verdict });
  }

  return (
    <div className="page">
      <div className="reference playground">
        <nav>
          <a href="#sql">All of SQL</a>
          <a href="#home">All lessons</a>
        </nav>
        <h1>Playground</h1>
        <p className="intro">Try anything. It runs in your own browser, and nothing here can break.</p>
        <div className="editor">
          <label htmlFor="code">Write your SQL</label>
          <textarea
            id="code"
            rows={Math.max(7, code.split("\n").length + 1)}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                void run("result", code);
              }
            }}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
          />
          <div className="actions">
            <button className="go" onClick={() => run("result", code)} disabled={busy || !code.trim()}>{busy ? "Running…" : "Run"}</button>
          </div>
        </div>
        <div className="result" aria-live="polite">
          {result?.verdict.error && <p className="problem"><b>That didn't run.</b> {result.verdict.error}</p>}
          {result?.verdict.table && <TableCard {...toCard(result.title, result.verdict.table)} />}
          {result && !result.verdict.table && !result.verdict.error && <p className="hand">That worked. It didn't return any rows.</p>}
        </div>
        <TableList onLook={(name) => run(name, `SELECT * FROM ${name}`)} disabled={busy} />
      </div>
    </div>
  );
}

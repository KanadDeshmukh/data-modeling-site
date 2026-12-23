// SQL runs in the background, so a query that never ends can be stopped without freezing the page.
import initSqlJs from "sql.js";
import wasm from "sql.js/dist/sql-wasm-browser.wasm?url";
import { run, type Task, type Verdict } from "./engine";

const ready = initSqlJs({ locateFile: () => wasm });

self.onmessage = async (event: MessageEvent<{ id: number; code: string; task?: Task }>) => {
  const { id, code, task } = event.data;
  let verdict: Verdict;
  try {
    verdict = run(await ready, code, task);
  } catch (e) {
    verdict = { table: null, error: `The database couldn't start: ${e instanceof Error ? e.message : e}` };
  }
  self.postMessage({ id, verdict });
};

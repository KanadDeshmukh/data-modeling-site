import type { Task, Verdict } from "./engine";

let worker: Worker | null = null;
let warm = false;
let lastId = 0;

/** Send SQL to the background database. Stops it if it takes too long. */
export function runSql(code: string, task?: Task): Promise<Verdict> {
  worker ??= new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  const current = worker;
  const id = ++lastId;
  return new Promise((resolve) => {
    const finish = (verdict: Verdict) => {
      clearTimeout(timer);
      current.onmessage = current.onerror = null;
      resolve(verdict);
    };
    const stop = (error: string) => {
      current.terminate();
      worker = null;
      warm = false;
      finish({ table: null, error });
    };
    // The first run also has to download the database, so give it longer.
    const timer = setTimeout(
      () => stop(warm ? "That took too long, so I stopped it. Could it be going round forever?" : "The database didn't load. Check your connection and try again."),
      warm ? 4000 : 30000,
    );
    current.onmessage = (event: MessageEvent<{ id: number; verdict: Verdict }>) => {
      if (event.data.id !== id) return; // an answer to an earlier question
      warm = true;
      finish(event.data.verdict);
    };
    current.onerror = () => stop("The database didn't load. Reload the page and try again.");
    current.postMessage({ id, code, task });
  });
}

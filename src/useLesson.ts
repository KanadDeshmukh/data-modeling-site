import { useEffect, useState } from "react";
import { markFinished, read, setLastLesson, write } from "./storage";

/**
 * Keeps track of where the learner is in a lesson and what they have done.
 * `steps` must end with "done". `start` holds the lesson's own answers, all empty.
 */
export function useLesson<S extends string, D extends object>(id: string, steps: readonly S[], start: D) {
  type Progress = D & { step: S };
  const beginning = { ...start, step: steps[0] } as Progress;

  const [p, setP] = useState<Progress>(() => {
    const saved = { ...beginning, ...read<Partial<Progress>>(id) };
    return steps.includes(saved.step) ? saved : beginning;
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    write(id, p);
    if (p.step === "done") markFinished(id);
  }, [id, p]);

  useEffect(() => setLastLesson(id), [id]);

  const index = steps.indexOf(p.step);
  const change = (next: Partial<Progress>) => setP((old) => ({ ...old, ...next }));
  const move = (by: number) => {
    setMessage("");
    change({ step: steps[index + by] } as Partial<Progress>);
    window.scrollTo({ top: 0 });
  };

  return {
    p,
    change,
    message,
    say: setMessage,
    index,
    count: steps.length,
    next: () => move(1),
    back: () => move(-1),
    restart: () => {
      setMessage("");
      setP(beginning);
      window.scrollTo({ top: 0 });
    },
  };
}

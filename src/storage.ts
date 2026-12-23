// Remembers progress in the learner's own browser. Nothing is sent anywhere.
// Saving can fail, for example in a private window. The lessons still work without it.

export function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(`data-modeling:${key}`) ?? "null") as T | null;
  } catch {
    return null;
  }
}

export function write(key: string, value: unknown) {
  try {
    localStorage.setItem(`data-modeling:${key}`, JSON.stringify(value));
  } catch {
    /* progress just won't be remembered */
  }
}

/** Lessons the learner has finished at least once. */
export function finishedLessons(): number[] {
  const finished = new Set(read<number[]>("finished") ?? []);
  if (read<{ step?: string }>("lesson-1")?.step === "done") finished.add(1);
  return [...finished];
}

export function markFinished(lesson: number) {
  write("finished", [...new Set([...finishedLessons(), lesson])]);
}

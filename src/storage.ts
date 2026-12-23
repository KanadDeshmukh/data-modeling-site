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

/** Ids of the lessons the learner has finished at least once, like "lesson-3" or "sql-12". */
export function finishedLessons(): string[] {
  // The first version of the site saved plain numbers.
  const saved = read<(string | number)[]>("finished") ?? [];
  const finished = new Set(saved.map((id) => (typeof id === "number" ? `lesson-${id}` : id)));
  if (read<{ step?: string }>("lesson-1")?.step === "done") finished.add("lesson-1");
  return [...finished];
}

export function markFinished(lesson: string) {
  write("finished", [...new Set([...finishedLessons(), lesson])]);
}

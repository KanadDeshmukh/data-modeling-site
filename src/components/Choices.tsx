export type Choice<T extends string> = { id: T; text: string; reply?: string };

/** A list of options where the learner can change their mind as often as they like. */
export function Choices<T extends string>(props: {
  options: Choice<T>[];
  picked: T | null;
  onPick: (id: T) => void;
}) {
  const reply = props.options.find((o) => o.id === props.picked)?.reply;
  return (
    <>
      <div className="choices">
        {props.options.map((o) => (
          <button key={o.id} aria-pressed={props.picked === o.id} onClick={() => props.onPick(o.id)}>
            {o.text}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="reply">{reply}</p>
    </>
  );
}

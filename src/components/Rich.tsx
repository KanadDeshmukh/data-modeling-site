/** Text where `backticks` show code and **stars** make words bold. */
export function Rich({ children }: { children: string }) {
  return (
    <>
      {children.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) => {
        if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
        if (part.startsWith("**")) return <b key={i}>{part.slice(2, -2)}</b>;
        return part;
      })}
    </>
  );
}

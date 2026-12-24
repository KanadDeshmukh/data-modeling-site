/** A short burst when a lesson is finished. It's only decoration, and stays still for people who prefer less motion. */
export function Confetti() {
  return (
    <span className="confetti" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const far = 90 + (i % 4) * 26;
        const style = { "--x": `${Math.cos(angle) * far}px`, "--y": `${Math.sin(angle) * far * 0.7}px`, "--turn": `${i * 47}deg` };
        return <i key={i} style={style as React.CSSProperties} />;
      })}
    </span>
  );
}

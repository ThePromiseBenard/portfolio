export type Section = "about" | "work" | "writing";

// Sweep one parameter across 25 traces. Each page has its own pair of oscillations.
function trace(section: Section, phase: number) {
  if (section === "work") {
    const angle = phase * 0.65;
    return (
      <ellipse
        key={phase}
        rx="51"
        ry="62"
        transform={`matrix(1 ${(62 / 51) * Math.sin(angle)} 0 ${Math.cos(angle)} ${(phase - 0.5) * 70} 0)`}
      />
    );
  }
  const points = Array.from({ length: 88 }, (_, i) => {
    const t = (i / 88) * 2 * Math.PI;
    const x = section === "about" ? 76 * Math.cos(t + 0.44 * phase) : 74 * Math.sin(t);
    const y =
      section === "about"
        ? (47 + phase * 13) * Math.sin(2 * t)
        : (14 + 18 * phase) * Math.cos(t) + 20 * Math.sin(2 * t + 0.6) + phase * 64 - 32;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return <polygon key={phase} points={points.join(" ")} />;
}

export function engraving(section: Section) {
  return (
    <g transform={section === "writing" ? "rotate(15)" : "rotate(-23)"}>
      {Array.from({ length: 25 }, (_, index) => trace(section, index / 24))}
    </g>
  );
}

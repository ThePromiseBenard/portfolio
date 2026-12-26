import { trace } from "../portrait/harmonic";

export type Section = "about" | "work" | "writing";

function orbit(phase: number) {
  const points = Array.from({ length: 88 }, (_, i) => {
    const t = (i / 88) * 2 * Math.PI;
    const x = 76 * Math.cos(t + 0.44 * phase);
    const y = (47 + phase * 13) * Math.sin(2 * t);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return <polygon key={phase} points={points.join(" ")} />;
}

export function orbitDrawing() {
  return (
    <g transform="rotate(-23)">
      {Array.from({ length: 25 }, (_, index) => orbit(index / 24))}
    </g>
  );
}

// On the site, a second screenful of the portrait wave passes across the glass.
export function signal(start = 0) {
  return Array.from({ length: 9 }, (_, i) => (
    <polyline key={i} points={trace((i - 4) / 4, start, 20)} />
  ));
}

export const letterLines = ["Dear reader,", "I’m glad", "you’re here."];

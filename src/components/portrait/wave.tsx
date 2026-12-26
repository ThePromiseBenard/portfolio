import styles from "./portrait.module.css";

// Each still portrait has its own interference pattern. Sampling the same
// harmonic at different phases makes adjacent traces cross at the edges.
function trace(index: number, pose: number) {
  const phase = (index - 10) / 10;
  const amplitude = pose === 1 ? -0.82 : 1;
  const points = [];
  for (let x = 0; x <= 660; x += 10) {
    const angle = (x / 660 - 0.5) * 2 * Math.PI;
    const y =
      160 +
      amplitude * 66 * Math.sin(angle * (1.4 + pose * 0.22) + phase * 0.9 + pose * 0.46) +
      phase * 16 +
      10 * Math.cos(2.6 * angle + phase * 0.78 + pose * 0.32);
    points.push(`${x},${y.toFixed(1)}`);
  }
  return points.join(" ");
}

export function Wave({ pose, className = styles.wave }: { pose: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 660 320"
      stroke="currentColor"
      fill="none"
      strokeWidth="0.95"
    >
      {Array.from({ length: 21 }, (_, index) => (
        <polyline key={index} points={trace(index, pose)} />
      ))}
    </svg>
  );
}

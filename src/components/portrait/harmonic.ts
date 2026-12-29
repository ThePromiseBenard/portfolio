// Sample the same harmonic at different phases so the traces cross at the edges.
export function trace(phase: number, start = 0, step = 10) {
  const points = [];
  for (let x = start; x <= 660; x += step) {
    const angle = (x / 660 - 0.5) * 2 * Math.PI;
    const y =
      160 -
      54.12 * Math.sin(angle * 1.62 + phase * 0.9 + 0.46) +
      phase * 16 +
      10 * Math.cos(2.6 * angle + phase * 0.78 + 0.32);
    points.push(`${x},${y.toFixed(1)}`);
  }
  return points.join(" ");
}

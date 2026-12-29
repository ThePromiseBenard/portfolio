import type { Thread } from "@/content/career";
import styles from "./about.module.css";

// Each row carries both threads. The one that owns the row swings out to meet its story.
function strand(from: number, reach: number, to: number, share: number) {
  const x = from + (reach - from) * share;
  return `M${from},0 C${from},22 ${x},24 ${x},50 S${to},78 ${to},100`;
}

type StrandsProps = {
  thread: Thread;
  /** The last physics row, where the threads part. */
  parts?: boolean;
  /** The end of the page, where they meet again. */
  joins?: boolean;
};

function Lines({ thread, parts, joins }: StrandsProps) {
  const together = thread === "physics";
  const sides = [
    { name: "teaching", rest: 41, reach: thread === "teaching" ? 4 : 47 },
    { name: "building", rest: 59, reach: thread === "building" ? 96 : 53 },
  ];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {sides.map(({ name, rest, reach }) => (
        <g key={name} data-thread={name}>
          {Array.from({ length: 7 }, (_, i) => {
            const share = 0.4 + i * 0.1;
            if (joins) return <path key={i} d={`M${rest},0 C${rest},50 50,45 50,100`} />;
            return together ? (
              <path
                key={i}
                d={strand(50, name === "teaching" ? 34 : 66, parts ? rest : 50, share)}
              />
            ) : (
              <path key={i} d={strand(rest, reach, rest, share)} />
            );
          })}
        </g>
      ))}
    </svg>
  );
}

// The faint lines are always there. The drawn copy follows the reader down the page.
export function Strands(props: StrandsProps) {
  return (
    <div className={styles.strands}>
      <Lines {...props} />
      <div className={styles.drawn}>
        <Lines {...props} />
      </div>
      {!props.joins && <span className={styles.knot} />}
    </div>
  );
}

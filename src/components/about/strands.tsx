import type { Thread } from "@/content/threads";
import styles from "./about.module.css";

// Each row carries both threads. The one that owns the row swings out to meet its story.
function strand(from: number, reach: number, to: number, share: number) {
  const x = from + (reach - from) * share;
  return `M${from},0 C${from},22 ${x},24 ${x},50 S${to},78 ${to},100`;
}

type StrandsProps = {
  /** Leave this out for the end of the page, where the threads meet again. */
  thread?: Thread;
  /** Whether the threads already share one line as they enter or leave the row. */
  joinedAbove?: boolean;
  joinedBelow?: boolean;
};

function Lines({ thread, joinedAbove, joinedBelow }: StrandsProps) {
  const sides = [
    { name: "teaching", apart: 41, out: 4, shared: 34, inward: 47 },
    { name: "building", apart: 59, out: 96, shared: 66, inward: 53 },
  ];
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {sides.map(({ name, apart, out, shared, inward }) => {
        const from = joinedAbove ? 50 : apart;
        const to = joinedBelow ? 50 : apart;
        const reach = thread === name ? out : thread === "physics" ? shared : inward;
        return (
          <g key={name} data-thread={name}>
            {Array.from({ length: 7 }, (_, i) => (
              <path
                key={i}
                d={
                  thread
                    ? strand(from, reach, to, 0.4 + i * 0.1)
                    : `M${from},0 C${from},50 ${to},45 ${to},100`
                }
              />
            ))}
          </g>
        );
      })}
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
      {props.thread && <span className={styles.knot} />}
    </div>
  );
}

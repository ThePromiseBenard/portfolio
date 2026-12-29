import type { ProjectSlug } from "@/content/projects";
import styles from "./diagram.module.css";

function SharedField() {
  return (
    <>
      <path d="M180 96v17m-94 25v-13q0-12 12-12h164q12 0 12 12v13" />
      <circle cx="180" cy="113" r="3" fill="currentColor" />
      <g className={styles.sheet}>
        {[12, 6, 0].map((offset) => (
          <rect key={offset} x="82" y={12 + offset} width="196" height="72" rx="7" />
        ))}
      </g>
      <text className={styles.title} x="180" y="44">
        Shared field
      </text>
      <text x="180" y="66">
        Label, focus, error
      </text>
      {[
        { x: 86, label: "Company name", error: "Name required" },
        { x: 274, label: "Permit number", error: "Invalid format" },
      ].map(({ x, label, error }) => (
        <g key={label} transform={`translate(${x} 0)`}>
          <rect className={styles.sheet} x="-78" y="138" width="156" height="78" rx="6" />
          <text x="0" y="160">
            {label}
          </text>
          <rect x="-62" y="170" width="124" height="16" rx="3" fill="url(#vascon-hatch)" />
          <text className={styles.note} x="0" y="206">
            {error}
          </text>
        </g>
      ))}
    </>
  );
}

function Availability() {
  return (
    <>
      {[9, 10, 11, 12].map((hour, index) => (
        <g key={hour} transform={`translate(${30 + index * 100} 0)`}>
          <text className={styles.note} x="0" y="21">
            {hour === 12 ? "Noon" : `${hour} am`}
          </text>
          <path className={styles.guide} d="M0 33v122" />
        </g>
      ))}
      <rect x="130" y="34" width="100" height="122" fill="url(#livwell-hatch)" stroke="none" />
      <rect className={styles.sheet} x="30" y="45" width="200" height="38" rx="6" />
      <text x="130" y="69">
        Staff on shift
      </text>
      <rect className={styles.sheet} x="130" y="107" width="200" height="38" rx="6" />
      <text x="230" y="131">
        Client free
      </text>
      <path d="M130 158v8h100v-8m-50 8v10" />
      <text className={styles.title} x="180" y="206">
        One hour in common
      </text>
    </>
  );
}

function BalanceTiming() {
  return (
    <>
      <path d="M25 60v-9h310v9M25 106h310" />
      <text x="180" y="34">
        Time the customer waits
      </text>
      <path className={styles.guide} d="M25 60v59M335 60v59M114 79v66M246 79v66" />
      <rect x="114" y="86" width="132" height="40" rx="3" fill="url(#zynta-hatch)" />
      <circle cx="25" cy="106" r="4" fill="currentColor" />
      <circle cx="335" cy="106" r="4" fill="currentColor" />
      <text textAnchor="start" x="10" y="144">
        Open
      </text>
      <text textAnchor="end" x="350" y="144">
        Balance
      </text>
      <text textAnchor="start" x="10" y="163">
        dashboard
      </text>
      <text textAnchor="end" x="350" y="163">
        visible
      </text>
      <path d="M114 138v8h132v-8" />
      <text className={styles.title} x="180" y="182">
        250 ms
      </text>
      <text x="180" y="205">
        API response target
      </text>
    </>
  );
}

function OptionalCount() {
  return (
    <>
      <rect className={styles.sheet} x="78" y="12" width="204" height="53" rx="6" />
      <text className={styles.code} x="180" y="44">
        count?: number
      </text>
      <path d="M180 65v7c0 35-97 7-97 51m97-51c0 35 97 7 97 51" />
      <circle className={styles.sheet} cx="83" cy="126" r="3" />
      <circle className={styles.sheet} cx="277" cy="126" r="3" />
      <text className={styles.value} x="83" y="175">
        0
      </text>
      <text className={styles.value} x="277" y="175">
        —
      </text>
      <text x="83" y="205">
        No items
      </text>
      <text x="277" y="205">
        Count unavailable
      </text>
    </>
  );
}

const diagrams = {
  vascon: {
    Drawing: SharedField,
    alt: "A shared field handles labels, focus and errors for company names and permit numbers.",
    caption: "In this example, each form sets its own rules. The library displays the error.",
  },
  livwell: {
    Drawing: Availability,
    alt: "A 9 am to 11 am shift overlaps the client’s 10 am to noon availability from 10 am to 11 am.",
    caption: "In this example, the only hour both people have free starts at ten.",
  },
  zynta: {
    Drawing: BalanceTiming,
    alt: "The API’s 250 ms response target covers one part of the time from opening the dashboard to seeing the balance.",
    caption: "The server has a time budget. The full wait varies by connection and device.",
  },
  platform: {
    Drawing: OptionalCount,
    alt: "A zero count means no items. A missing count means the number of items is unknown.",
    caption: "An example of the difference between an empty list and an unknown count.",
  },
};

export function StudyDiagram({ project }: { project: ProjectSlug }) {
  const { Drawing, alt, caption } = diagrams[project];
  return (
    <figure className={styles.figure}>
      <svg
        viewBox="0 0 360 224"
        role="img"
        aria-label={alt}
        fill="none"
        stroke="currentColor"
        textAnchor="middle"
      >
        <defs>
          <pattern
            id={`${project}-hatch`}
            width="5"
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <path d="M0 0v5" strokeWidth="1.5" opacity="0.7" />
          </pattern>
        </defs>
        <Drawing />
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

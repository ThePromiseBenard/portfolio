"use client";

import { Popover } from "@base-ui/react/popover";
import { useEffect, useState } from "react";
import styles from "./site.module.css";

function matchBrowserColour() {
  const colour = getComputedStyle(document.documentElement).backgroundColor;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", colour);
}

const colours = ["Iris", "Graphite", "Apricot", "Rose", "Pollen", "Lake", "Moss", "Blue"];

// The portal only mounts after interaction, when the head script has restored the theme.
function Choices() {
  const [mode, setMode] = useState(() => document.documentElement.dataset.portrait);
  const [tint, setTint] = useState(() => document.documentElement.dataset.tint);

  function apply(key: "portrait" | "tint", value: string) {
    if (key === "portrait") setMode(value);
    else setTint(value);
    document.documentElement.setAttribute(`data-${key}`, value);
    matchBrowserColour();
    try {
      localStorage.setItem(`pb-${key}`, value);
    } catch {
      // Storage can be disabled. The in-page selection still works.
    }
  }

  return (
    <>
      <div className={styles.modes}>
        {["Light", "Dark"].map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={mode === name.toLowerCase()}
            onClick={() => apply("portrait", name.toLowerCase())}
          >
            {name}
          </button>
        ))}
      </div>
      <div className={styles.swatches} role="group" aria-label="Colour">
        {colours.map((name) => (
          <button
            key={name}
            type="button"
            data-tint={name}
            title={name}
            aria-label={name}
            aria-pressed={tint === name}
            onClick={() => apply("tint", name)}
          />
        ))}
      </div>
    </>
  );
}

export function Appearance() {
  useEffect(matchBrowserColour, []);
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label="Appearance"
        title="Appearance"
        className={styles.appearance}
      />
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={10} className={styles.positioner}>
          <Popover.Popup className={styles.palette} aria-label="Choose appearance">
            <Choices />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

"use client";

import { useEffect, useState } from "react";

export function CopyCode({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");
  useEffect(() => {
    if (label === "Copy") return;
    const timer = window.setTimeout(() => setLabel("Copy"), 2000);
    return () => window.clearTimeout(timer);
  }, [label]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      setLabel("Copy failed");
    }
  }
  return (
    <button type="button" aria-live="polite" onClick={copy}>
      {label}
    </button>
  );
}

"use client";

import shared from "@/components/portfolio/sections.module.css";

export function PrintButton() {
  return (
    <button type="button" className={shared.link} onClick={() => window.print()}>
      Print or save PDF
    </button>
  );
}

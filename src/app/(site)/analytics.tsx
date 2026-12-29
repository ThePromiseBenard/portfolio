"use client";

import { useEffect } from "react";

// Mounted once in the public root layout. Studio has its own document.
export function Analytics({ origin, token }: { origin: string; token: string }) {
  useEffect(() => {
    if (
      location.origin !== origin ||
      navigator.doNotTrack === "1" ||
      ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl) ||
      document.querySelector("script[data-cf-beacon]")
    ) {
      return;
    }

    const beacon = document.createElement("script");
    beacon.type = "module";
    beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
    beacon.dataset.cfBeacon = JSON.stringify({ token });
    document.head.appendChild(beacon);
  }, [origin, token]);

  return null;
}

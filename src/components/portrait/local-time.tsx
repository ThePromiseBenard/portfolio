"use client";

import { useEffect, useState } from "react";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
});

export function LocalTime() {
  const [time, setTime] = useState("");

  useEffect(() => {
    // Read the clock only in the browser, then refresh at each minute boundary.
    let timer: number;
    function tick() {
      const now = new Date();
      setTime(clock.format(now));
      timer = window.setTimeout(tick, 60_000 - (now.getTime() % 60_000));
    }
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <span>
      {/* The monospaced dashes hold the width of the time. */}
      {time ? <time dateTime={time}>{time}</time> : <span aria-hidden="true">--:--</span>} WAT
    </span>
  );
}

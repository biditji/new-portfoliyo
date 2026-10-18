"use client";

import { useEffect, useRef } from "react";
import { site } from "@/data/site";

/** Live local time in India. Written straight to the DOM; no re-renders. */
export default function LocalTime({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: site.timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const update = () => {
      if (ref.current) ref.current.textContent = format.format(new Date());
    };
    update();
    const id = window.setInterval(update, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className={`tabular ${className}`}>
      <span ref={ref}>--:--</span> {site.timeZoneLabel}
    </span>
  );
}

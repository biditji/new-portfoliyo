"use client";

import { useEffect, useRef } from "react";
import { createCursor } from "@/animations/cursor";
import { MQ, matches } from "@/lib/media";

/** Custom cursor: desktop + real mouse only, never with reduced motion or on touch. */
export default function CustomCursor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !matches(MQ.fine) || matches(MQ.reduced)) return;
    return createCursor(el);
  }, []);

  return (
    <div ref={root} className="cursor" aria-hidden="true">
      <div className="cursor__ring" data-cursor-ring />
      <div className="cursor__ball" data-cursor-ball>
        <span className="cursor__label" data-cursor-label />
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";

/**
 * Developer easter egg: Alt + G toggles the 12-column grid the layout is
 * built on. Uses a modifier so it never conflicts with typing or assistive
 * technology shortcuts.
 */
export default function GridOverlay() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.code !== "KeyG" || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      ref.current?.classList.toggle("is-visible");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div ref={ref} className="grid-overlay" aria-hidden="true">
      <div className="grid-12 h-full">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className={i >= 6 ? "hidden lg:block" : i >= 4 ? "hidden md:block" : "block"} />
        ))}
      </div>
    </div>
  );
}

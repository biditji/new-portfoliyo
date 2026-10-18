"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { MQ, matches } from "@/lib/media";

type MagneticProps = {
  children: ReactNode;
  /** Fraction of the pointer offset the element follows. Keep it subtle. */
  strength?: number;
  className?: string;
};

/**
 * Pulls its child toward the pointer while hovered and eases back on leave.
 * Reserved for a few important targets (nav, contact CTA, selected links).
 * Inert on touch devices and with reduced motion.
 */
export default function Magnetic({ children, strength = 0.3, className = "" }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !matches(MQ.fine) || matches(MQ.reduced)) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      // Measure from the resting centre (subtract the current offset).
      const cx = rect.left + rect.width / 2 - (gsap.getProperty(el, "x") as number);
      const cy = rect.top + rect.height / 2 - (gsap.getProperty(el, "y") as number);
      xTo((e.clientX - cx) * strength);
      yTo((e.clientY - cy) * strength);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "transform" });
    };
  }, [strength]);

  return (
    <span ref={ref} className={`magnetic ${className}`}>
      {children}
    </span>
  );
}

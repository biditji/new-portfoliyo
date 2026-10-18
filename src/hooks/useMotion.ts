"use client";

import type { RefObject } from "react";
import { gsap } from "@/lib/gsap";
import { MQ } from "@/lib/media";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

export type MotionConditions = {
  motion: boolean;
  reduced: boolean;
  desktop: boolean;
  tablet: boolean;
  mobile: boolean;
  fine: boolean;
};

export type MotionSetup = (scope: HTMLElement, conditions: MotionConditions) => void | (() => void);

/**
 * Runs a section's animation setup inside gsap.matchMedia(), scoped to the
 * section element. Everything created inside (tweens, ScrollTriggers,
 * SplitText) is reverted automatically when a condition changes or the
 * component unmounts. `setup` should be a module-level function so it is
 * stable across renders.
 */
export function useMotion<T extends HTMLElement>(ref: RefObject<T | null>, setup: MotionSetup) {
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add(
      {
        motion: MQ.motion,
        reduced: MQ.reduced,
        desktop: MQ.desktop,
        tablet: MQ.tablet,
        mobile: MQ.mobile,
        fine: MQ.fine,
      },
      (ctx) => setup(el, ctx.conditions as MotionConditions)
    );
    return () => mm.revert();
  }, [ref, setup]);
}

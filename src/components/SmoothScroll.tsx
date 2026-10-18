"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis";
import { MQ, matches } from "@/lib/media";
import { isIntroDone, onIntro, scrollToTarget } from "@/animations/transitions";

/**
 * Global scroll engine:  Lenis -> GSAP ticker -> ScrollTrigger -> scenes.
 *
 * Lenis is driven by the GSAP ticker so smooth scrolling and every
 * ScrollTrigger update happen in the same frame. Scenes use position:sticky
 * (no pinning), so Lenis only ever smooths native scroll. With reduced motion
 * Lenis is not created at all and the `motion` class (which turns on the
 * sticky scene layouts) is removed.
 */
export default function SmoothScroll() {
  useEffect(() => {
    let lenis: Lenis | null = null;
    const raf = (time: number) => lenis?.raf(time * 1000);
    const html = document.documentElement;

    if (!matches(MQ.reduced)) {
      lenis = new Lenis({
        // A little heavier than default: cinematic, but still responsive.
        lerp: 0.085,
        smoothWheel: true,
        allowNestedScroll: true,
        autoRaf: false,
        anchors: false,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      setLenis(lenis);
      // The preloader owns the screen until the intro.
      if (!isIntroDone()) lenis.stop();
    }

    // Keep the layout class in sync if the preference changes while the page is open.
    const reduced = window.matchMedia(MQ.reduced);
    const syncMotion = () => {
      html.classList.toggle("motion", !reduced.matches);
      ScrollTrigger.refresh();
    };
    reduced.addEventListener("change", syncMotion);

    const offIntro = onIntro(() => {
      lenis?.start();
      ScrollTrigger.refresh();
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (target) scrollToTarget(target, { immediate: true });
    });

    let disposed = false;
    document.fonts?.ready.then(() => {
      if (!disposed) ScrollTrigger.refresh();
    });

    return () => {
      disposed = true;
      offIntro();
      reduced.removeEventListener("change", syncMotion);
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);

  return null;
}

import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { $$ } from "@/lib/dom";
import { MQ, matches } from "@/lib/media";

/* -------------------------------------------------------------------------- */
/* Intro bus: the preloader announces the moment the page starts revealing.   */
/* -------------------------------------------------------------------------- */

type IntroListener = (immediate: boolean) => void;

const introListeners = new Set<IntroListener>();
let introDone = false;

/**
 * Subscribe to the page reveal. Subscribers that arrive after the reveal (for
 * example a matchMedia re-run on resize) are called with `immediate = true`
 * so they jump to their final state instead of replaying the intro.
 */
export function onIntro(listener: IntroListener) {
  if (introDone) {
    listener(true);
    return () => {};
  }
  introListeners.add(listener);
  return () => {
    introListeners.delete(listener);
  };
}

export function emitIntro(immediate = false) {
  if (introDone) return;
  introDone = true;
  introListeners.forEach((listener) => listener(immediate));
  introListeners.clear();
}

export function isIntroDone() {
  return introDone;
}

/* -------------------------------------------------------------------------- */
/* Preloader                                                                  */
/* -------------------------------------------------------------------------- */

function fontsReady(timeout = 1200) {
  const ready = typeof document !== "undefined" && document.fonts ? document.fonts.ready : Promise.resolve();
  return Promise.race([ready, new Promise((resolve) => setTimeout(resolve, timeout))]);
}

type PreloaderOptions = {
  /** Shorter sequence for repeat visits in the same session. */
  fast?: boolean;
  /** Fired when the preloader starts clearing: the hero intro begins underneath. */
  onReveal?: () => void;
  onComplete?: () => void;
};

/**
 * The calm before the hero: an almost empty black frame, two lines of
 * metadata and a hairline that draws across while a counter runs to 100.
 * Waits for the webfonts, then the hairline collapses into the right edge
 * and the frame clears. ~1.5s on first visit, ~0.8s for repeat visits.
 */
export function createPreloader(root: HTMLElement, { fast = false, onReveal, onComplete }: PreloaderOptions = {}) {
  let cancelled = false;
  const inner = $$(root, "[data-pl-inner]");
  const meta = $$(root, "[data-pl-meta]");
  const line = $$(root, "[data-pl-line]");
  const count = root.querySelector<HTMLElement>("[data-pl-count]");
  const progress = { value: 0 };

  gsap.set(inner, { visibility: "visible" });
  gsap.set(line, { scaleX: 0, transformOrigin: "left center" });

  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  const run = fast ? 0.45 : 1.05;

  tl.from(meta, { yPercent: 110, duration: fast ? 0.5 : 0.8, stagger: 0.05 }, 0)
    .to(line, { scaleX: 1, duration: run, ease: "expo.inOut" }, 0.15)
    .to(
      progress,
      {
        value: 100,
        duration: run,
        ease: "expo.inOut",
        onUpdate: () => {
          if (count) count.textContent = String(Math.round(progress.value)).padStart(3, "0");
        },
      },
      0.15
    );

  // Hold on 100 until the webfonts are ready so the hero type appears in its final face.
  const holdAt = 0.15 + run;
  tl.addPause(holdAt, () => {
    fontsReady().then(() => {
      if (!cancelled) tl.resume();
    });
  });

  tl.to(meta, { yPercent: -110, duration: 0.45, ease: "power3.in", stagger: 0.03 }, holdAt + 0.02)
    .to(line, { scaleX: 0, transformOrigin: "right center", duration: 0.55, ease: "expo.in" }, holdAt + 0.02)
    .call(() => onReveal?.(), undefined, holdAt + 0.35)
    .to(root, { autoAlpha: 0, duration: 0.35, ease: "power2.out" }, holdAt + 0.42)
    .call(() => onComplete?.());

  return {
    timeline: tl,
    cancel() {
      cancelled = true;
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Scrolling                                                                  */
/* -------------------------------------------------------------------------- */

const easeInOutExpo = (t: number) =>
  t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;

/**
 * Document scroll position of an in-page target. Scroll scenes marked
 * `data-scroll-anchor="end"` resolve to their final frame, so navigation
 * lands on the settled composition instead of its empty first frame.
 */
export function resolveScrollTop(target: HTMLElement) {
  const top = target.getBoundingClientRect().top + window.scrollY;
  if (target.dataset.scrollAnchor === "end") {
    return Math.max(0, top + target.offsetHeight - window.innerHeight);
  }
  return top;
}

/** Scrolls with Lenis when it is running, otherwise natively (reduced motion aware). */
export function scrollToTarget(target: HTMLElement | number, { immediate = false, duration = 1.6 } = {}) {
  const y = typeof target === "number" ? target : resolveScrollTop(target);
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(y, { duration, easing: easeInOutExpo, immediate, force: true });
    return;
  }
  const behavior: ScrollBehavior = immediate || matches(MQ.reduced) ? "auto" : "smooth";
  window.scrollTo({ top: y, behavior });
}

/**
 * Scroll position at which a scrubbed scene shows a given fraction of its
 * timeline. Used to bring keyboard focus inside a sticky stage into view.
 */
export function sceneScrollTop(scene: HTMLElement, stage: HTMLElement, fraction: number) {
  const top = scene.getBoundingClientRect().top + window.scrollY;
  return top + (scene.offsetHeight - stage.offsetHeight) * gsap.utils.clamp(0, 1, fraction);
}

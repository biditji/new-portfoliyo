import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";

export type SplitType = "chars" | "words" | "lines" | "words,lines" | "chars,words" | "chars,words,lines";

/**
 * Reusable splitter built on GSAP SplitText. Lines (or words/chars) are
 * wrapped in overflow masks so they can rise from underneath. Character
 * splits keep an accessible label on the parent; line/word splits keep
 * whole words in the DOM, so no ARIA rewriting is needed.
 */
export function splitText(target: HTMLElement, type: SplitType = "lines", vars: Partial<SplitText.Vars> = {}) {
  const mask = type.includes("lines") ? "lines" : type.includes("words") ? "words" : "chars";
  return SplitText.create(target, {
    type,
    mask,
    linesClass: "split-line",
    wordsClass: "split-word",
    charsClass: "split-char",
    aria: type.includes("chars") ? "auto" : "none",
    ...vars,
  });
}

/**
 * For markup that is split at render time (`.line-mask > .line-inner`):
 * each line rises as its mask enters the viewport. Batched so lines that
 * enter together stagger naturally.
 */
export function revealMasks(
  masks: HTMLElement[],
  { start = "top 90%", stagger = 0.09, duration = 1.25 }: { start?: string; stagger?: number; duration?: number } = {}
) {
  const inners = masks.map((mask) => mask.firstElementChild).filter((el): el is HTMLElement => el instanceof HTMLElement);
  if (!inners.length) return;
  gsap.set(inners, { yPercent: 112 });
  ScrollTrigger.batch(masks, {
    start,
    once: true,
    onEnter: (batch) =>
      gsap.to(
        batch.map((mask) => mask.firstElementChild),
        { yPercent: 0, duration, ease: "power4.out", stagger, overwrite: true }
      ),
  });
}

/** Reading-progress effect: words brighten from faint to full as the block scrolls through. */
export function scrubWords(
  words: HTMLElement[],
  trigger: HTMLElement,
  { from = 0.14, start = "top 75%", end = "bottom 60%" }: { from?: number; start?: string; end?: string } = {}
) {
  if (!words.length) return;
  return gsap.fromTo(
    words,
    { opacity: from },
    { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger, start, end, scrub: 0.5 } }
  );
}

/** Simple fade-and-rise for small UI text (labels, lists) without masks. */
export function riseIn(targets: HTMLElement[], trigger: HTMLElement, { start = "top 88%", stagger = 0.05 } = {}) {
  if (!targets.length) return;
  return gsap.from(targets, {
    y: 24,
    autoAlpha: 0,
    duration: 0.9,
    ease: "power3.out",
    stagger,
    scrollTrigger: { trigger, start, once: true },
  });
}

/**
 * Reduced motion: blocks simply fade in as they enter. Opacity only, no
 * movement, scale or rotation.
 */
export function fadeIn(targets: HTMLElement[], { start = "top 92%" } = {}) {
  if (!targets.length) return;
  gsap.set(targets, { opacity: 0 });
  ScrollTrigger.batch(targets, {
    start,
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, duration: 0.6, ease: "power1.out", stagger: 0.06, overwrite: true }),
  });
}

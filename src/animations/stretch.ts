import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";

const MIN_WDTH = 62;
const MAX_WDTH = 125;

/**
 * Hover typography distortion: letters near the pointer move along the
 * variable font's width axis (condensed letters widen, wide letters
 * condense) with a soft quadratic falloff, and relax when the pointer
 * leaves. Letters are `[data-stretch]` spans whose CSS reads
 * `font-variation-settings: "wdth" var(--wdth)`. Mouse only.
 */
type StretchOptions = {
  /** How far (in wdth units) the nearest letter moves. */
  gain?: number;
  /** Pointer influence radius in px. */
  radius?: number;
  /** Gate, e.g. only once a scene has settled. */
  enabled?: () => boolean;
};

export function createStretch(root: HTMLElement, { gain = 34, radius = 260, enabled = () => true }: StretchOptions = {}) {
  const letters = $$(root, "[data-stretch]");
  if (!letters.length) return () => {};

  const bases = letters.map((letter) => parseFloat(getComputedStyle(letter).getPropertyValue("--wdth")) || 100);
  const targets = bases.map((base) => gsap.utils.clamp(MIN_WDTH, MAX_WDTH, base > 100 ? base - gain : base + gain));
  letters.forEach((letter, i) => gsap.set(letter, { "--wdth": bases[i] }));
  const setters = letters.map((letter) => gsap.quickTo(letter, "--wdth", { duration: 0.7, ease: "power3.out" }));

  let frame = 0;
  let inside = false;
  let px = 0;
  let py = 0;

  const update = () => {
    frame = 0;
    const active = inside && enabled();
    letters.forEach((letter, i) => {
      let t = 0;
      if (active) {
        const r = letter.getBoundingClientRect();
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
        t = Math.max(0, 1 - d / radius);
      }
      setters[i](bases[i] + (targets[i] - bases[i]) * t * t);
    });
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    inside = true;
    px = e.clientX;
    py = e.clientY;
    schedule();
  };
  const onLeave = () => {
    inside = false;
    schedule();
  };

  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);
  return () => {
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerleave", onLeave);
    cancelAnimationFrame(frame);
    gsap.killTweensOf(letters);
    letters.forEach((letter) => letter.style.removeProperty("--wdth"));
  };
}

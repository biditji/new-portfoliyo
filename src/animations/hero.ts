import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { createShapeMask, readVar } from "./shapes";

/**
 * The opening scene: hero → circle → manifesto.
 *
 * Intro (time based, paused until the preloader clears):
 *   1. the frame is almost empty, the hairlines draw in
 *   2. the metadata rises out of its masks
 *   3. three giant words fly in from outside the frame at different speeds
 *      while every letter scales 0.2 → 1 (they overlap on the way in)
 *   4. a circle rolls into the composition from the right
 *   5. the words keep growing very slowly, just past 1
 *
 * Scroll (scrubbed across the sticky stage):
 *   the words split up (one is pushed out, one rotates to vertical and leaves,
 *   one scales through the camera with its letters spreading) while the
 *   circle expands to cover the frame. The circle is a clip-path on the next
 *   section, so once it fills the screen the manifesto is already there.
 *
 * The hero layer uses mix-blend-mode: difference, so everything crossing the
 * circle inverts. Intro tweens move inner wrappers, scroll tweens move outer
 * wrappers: the two never fight over one element.
 */
export function createOpening(root: HTMLElement, { compact = false } = {}) {
  const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  const stage = root.querySelector<HTMLElement>("[data-stage]");
  const reveal = root.querySelector<HTMLElement>("[data-reveal]");
  if (!stage || !reveal) return { intro };

  const word = (name: string) => root.querySelector<HTMLElement>(`[data-hero-word="${name}"]`);
  const inner = (el: HTMLElement | null) => el?.querySelector<HTMLElement>("[data-hero-word-in]") ?? null;
  const chars = (el: HTMLElement | null) => (el ? $$(el, "[data-hero-char]") : []);

  const build = word("build");
  const digital = word("digital");
  const experiences = word("experiences");
  const words = [build, digital, experiences].filter((el): el is HTMLElement => el !== null);

  const geo = root.querySelector<HTMLElement>("[data-geo]");
  const ring = root.querySelector<HTMLElement>("[data-geo-ring]");
  const ringInner = root.querySelector<HTMLElement>("[data-geo-ring-in]");
  const lineWraps = $$(root, "[data-geo-line]");
  const groups = $$(root, "[data-hero-group]");
  const meta = $$(root, "[data-hero-meta]");
  const statement = $$(reveal, "[data-statement-line]");
  const revealMeta = $$(reveal, "[data-reveal-meta]");

  const W = () => stage.offsetWidth;
  const H = () => stage.offsetHeight;

  // Resting circle geometry lives in CSS (--cx/--cy in %, --cr as a fraction
  // of the shorter side) so layout and motion share one source of truth.
  const cx = readVar(stage, "--cx", 72) / 100;
  const cy = readVar(stage, "--cy", 48) / 100;
  const cr = readVar(stage, "--cr", 0.15);
  const mask = createShapeMask(reveal, "circle", { x: 1.45, y: cy, size: 0 });

  /* Intro ------------------------------------------------------------------ */

  intro
    .from($$(root, "[data-geo-draw='x']"), { scaleX: 0, duration: 1.8, ease: "expo.inOut" }, 0)
    .from($$(root, "[data-geo-draw='y']"), { scaleY: 0, duration: 1.8, ease: "expo.inOut" }, 0.1)
    .from(meta, { yPercent: 110, duration: 1.1, ease: "power3.out", stagger: 0.045 }, 0.15)
    .from(inner(build), { x: () => -W() * 0.95, duration: 1.9 }, 0.32)
    .from(chars(build), { scale: 0.2, duration: 1.6, stagger: { each: 0.055, from: "end" } }, 0.32)
    .from(inner(digital), { x: () => W() * 0.95, duration: 2 }, 0.48)
    .from(chars(digital), { scale: 0.2, duration: 1.6, stagger: 0.045 }, 0.48)
    .from(inner(experiences), { y: () => H() * 0.85, duration: 2 }, 0.62)
    .from(chars(experiences), { scale: 0.2, yPercent: 45, duration: 1.7, stagger: { each: 0.035, from: "center" } }, 0.62)
    .fromTo(
      mask.state,
      { x: 1.45, size: 0 },
      { x: cx, size: cr, duration: 1.8, ease: "expo.out", onUpdate: mask.render },
      1.05
    )
    .from(ringInner, { scale: 0, rotation: -180, duration: 2.2 }, 1.1)
    // ...and slightly beyond 1: a slow push-in that keeps the frame alive.
    .to(words.map(inner).filter(Boolean), { scale: 1.035, duration: 6, ease: "sine.out", stagger: 0.2 }, 2);

  /* Scroll ----------------------------------------------------------------- */

  gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.8,
        invalidateOnRefresh: true,
        onRefresh: mask.measure,
      },
    })
    // calm breaks: metadata leaves, the geometry starts to turn
    .to(groups, { opacity: 0, y: () => -H() * 0.04, duration: 0.14, ease: "power1.in", stagger: 0.02 }, 0)
    .to(lineWraps, { rotation: (i: number) => (i === 0 ? -12 : 18), duration: 0.5 }, 0)
    .to(ring, { scale: compact ? 2.4 : 3.4, rotation: 220, duration: 0.6 }, 0)
    // tension: the words rearrange at different speeds
    .to(build, { x: () => -W() * 0.75, scale: 1.35, duration: 0.55, ease: "power1.in" }, 0)
    .to(
      digital,
      { x: () => W() * (compact ? 0.08 : 0.2), y: () => -H() * 0.06, rotation: 90, duration: 0.4, ease: "power2.inOut" },
      0.02
    )
    .to(digital, { y: () => -H() * 1.25, duration: 0.18, ease: "power2.in" }, 0.42)
    .to(experiences, { scale: compact ? 2.4 : 3.3, y: () => H() * 0.1, duration: 0.56, ease: "power2.in" }, 0.04)
    .to(
      chars(experiences),
      {
        x: (i: number, _el: Element, all: Element[]) => (i - (all.length - 1) / 2) * W() * 0.014,
        duration: 0.5,
        ease: "power1.in",
      },
      0.04
    )
    // explosion: the circle takes the frame
    .to(mask.state, { cover: 1, duration: 0.5, ease: "power3.in", onUpdate: mask.render }, 0.1)
    .to(geo ? [...words, geo] : words, { autoAlpha: 0, duration: 0.05 }, 0.58)
    // reveal: the manifesto was inside the circle all along
    .fromTo(statement, { yPercent: 112 }, { yPercent: 0, duration: 0.24, ease: "power3.out", stagger: 0.07 }, 0.6)
    .fromTo(revealMeta, { yPercent: 110 }, { yPercent: 0, duration: 0.2, ease: "power3.out", stagger: 0.05 }, 0.7)
    .to({}, { duration: 0.12 }, 0.88);

  return { intro };
}

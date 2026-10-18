import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { createShapeMask, readVar } from "./shapes";
import { sceneScrollTop, scrollToTarget } from "./transitions";

/**
 * Contact, the climax. Two identical compositions are stacked in a sticky
 * stage: a dark one (decorative) and the real, light one on top, clipped by
 * a circle.
 *
 *   tension    the three lines arrive scattered (pushed aside, tilted,
 *              shrunk) and lock into one column; the ring turns into place
 *   point      a point of light appears inside the ring
 *   explosion  it expands until the light composition is the whole frame:
 *              the background has flipped, the type scales up a touch
 *   settle     the contact details rise in and the frame holds still
 *
 * Both layers receive the same transforms, so the circle reads as a colour
 * inversion travelling through one composition.
 */
export function createContactScene(scene: HTMLElement, { compact = false } = {}) {
  const stage = scene.querySelector<HTMLElement>("[data-contact-stage]");
  const light = scene.querySelector<HTMLElement>("[data-contact-light]");
  const dark = scene.querySelector<HTMLElement>("[data-contact-dark]");
  if (!stage || !light || !dark) return { dispose: () => {}, settled: () => true };

  const W = () => stage.offsetWidth;
  const H = () => stage.offsetHeight;
  const pairs = $$(dark, "[data-contact-line]").map((line, i) => [line, $$(light, "[data-contact-line]")[i]]);
  const rings = $$(scene, "[data-contact-ring]");
  const info = $$(light, "[data-contact-info]");

  const mask = createShapeMask(light, "circle", {
    x: readVar(stage, "--cx", 50) / 100,
    y: readVar(stage, "--cy", 50) / 100,
    size: 0,
  });

  const scattered = [
    { x: () => -W() * (compact ? 0.18 : 0.3), rotation: -5 },
    { x: () => W() * (compact ? 0.22 : 0.36), rotation: compact ? 6 : 10 },
    { scale: 0.45, y: () => H() * 0.14 },
  ];

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: scene,
      start: "top bottom",
      end: "bottom bottom",
      scrub: 0.8,
      invalidateOnRefresh: true,
      onRefresh: mask.measure,
    },
  });

  // fromTo throughout: from() end values get re-recorded wrongly on refresh in scrubbed timelines.
  const home = { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.42, ease: "power2.out" };
  pairs.forEach((pair, i) => {
    tl.fromTo(pair, scattered[i % scattered.length], home, 0.04 + i * 0.05);
  });
  tl.fromTo(rings, { scale: 0.25, rotation: -160 }, { scale: 1, rotation: 0, duration: 0.5, ease: "power2.out" }, 0.04)
    .to(mask.state, { size: compact ? 0.035 : 0.025, duration: 0.07, ease: "back.out(3)", onUpdate: mask.render }, 0.48)
    .to(mask.state, { cover: 1, duration: 0.24, ease: "power3.in", onUpdate: mask.render }, 0.58)
    .to(pairs.flat(), { scale: 1.05, duration: 0.3, ease: "power1.inOut" }, 0.6)
    .to(rings, { rotation: 90, scale: 1.2, duration: 0.4 }, 0.58)
    .fromTo(info, { yPercent: 50, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.12, stagger: 0.025, ease: "power3.out" }, 0.8)
    .to({}, { duration: 0.06 }, 0.94);

  // Keyboard: focus inside the (still hidden) light layer jumps to the settled frame.
  const onFocusIn = () => {
    const st = tl.scrollTrigger;
    if (st && st.progress < 0.95) scrollToTarget(sceneScrollTop(scene, stage, 1), { duration: 1.1 });
  };
  light.addEventListener("focusin", onFocusIn);
  return {
    dispose: () => light.removeEventListener("focusin", onFocusIn),
    /** True once the light composition owns the frame. */
    settled: () => (tl.scrollTrigger?.progress ?? 1) > 0.82,
  };
}

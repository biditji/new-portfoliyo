import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { splitText } from "./textReveal";

/**
 * Manifesto → Work. Three words sit on a hairline. As the stage arrives they
 * drift into alignment; then the hairline opens into a black rectangle that
 * pushes the words above and below out of the frame. When it fills the
 * screen it *is* the next (black) section, so there is no seam.
 *
 * The push is rigid: words move by exactly half the rectangle's height, so
 * they stay against its edges the whole way.
 */
export function createPush(scene: HTMLElement) {
  const stage = scene.querySelector<HTMLElement>("[data-push-stage]");
  const bar = scene.querySelector<HTMLElement>("[data-bar]");
  if (!stage || !bar) return;
  const H = () => stage.offsetHeight;
  const words = $$(scene, "[data-push-word]");

  gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true },
    })
    // fromTo throughout: from() end values get re-recorded wrongly on refresh in scrubbed timelines
    .fromTo(words, { xPercent: (i: number) => [-46, 60, -34][i % 3] }, { xPercent: 0, duration: 0.42, ease: "power2.out" }, 0)
    .fromTo(bar, { scaleX: 0, scaleY: () => 1 / H() }, { scaleX: 1, duration: 0.24, ease: "power2.inOut" }, 0.2)
    .to(bar, { scaleY: 1, duration: 0.5, ease: "power2.inOut" }, 0.48)
    .to($$(scene, "[data-push='up']"), { y: () => -H() / 2, duration: 0.5, ease: "power2.inOut" }, 0.48)
    .to($$(scene, "[data-push='down']"), { y: () => H() / 2, duration: 0.5, ease: "power2.inOut" }, 0.48)
    .to({}, { duration: 0.04 });
}

/**
 * An oversized paragraph that rearranges itself: every line starts pushed
 * off its alignment (alternating sides, different amounts) and slides home
 * while the words brighten, so the block reads as if it were being typeset
 * by the scroll. Re-splits on resize.
 */
export function createRearrange(target: HTMLElement, { amount = 0.12 } = {}) {
  const offsets = [-1, 0.55, -0.35, 0.8, -0.65, 0.3];
  return splitText(target, "words,lines", {
    autoSplit: true,
    onSplit(self) {
      return gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: target, start: "top 92%", end: "bottom 55%", scrub: 0.6 },
        })
        .fromTo(self.lines, { yPercent: 110 }, { yPercent: 0, duration: 0.3, stagger: 0.05, ease: "power3.out" }, 0)
        .fromTo(
          self.masks,
          { x: (i: number) => offsets[i % offsets.length] * window.innerWidth * amount },
          { x: 0, duration: 1 },
          0
        )
        .fromTo(self.words, { opacity: 0.14 }, { opacity: 1, duration: 0.9, stagger: 0.012 }, 0.05);
    },
  });
}

/**
 * Kinetic skill rows: each row is a track holding its words twice; tracks
 * slide in alternating directions at speeds set by their length, and a
 * difference-blended disc travels through the field, inverting whatever
 * passes under it.
 */
export function createKinetic(field: HTMLElement, { compact = false } = {}) {
  const scrub = { trigger: field, start: "top bottom", end: "bottom top", scrub: 0.5 };
  $$(field, "[data-skill-track]").forEach((track, i) => {
    const forward = i % 2 === 0;
    gsap.fromTo(
      track,
      { xPercent: forward ? 4 : -46 },
      { xPercent: forward ? -46 : 4, ease: "none", scrollTrigger: scrub }
    );
  });
  const lens = field.querySelector<HTMLElement>("[data-skills-lens]");
  if (lens) {
    gsap.fromTo(
      lens,
      { scale: 0.35, yPercent: -60, xPercent: compact ? -20 : -80 },
      { scale: compact ? 1.1 : 1.25, yPercent: 40, xPercent: compact ? 20 : 60, ease: "none", scrollTrigger: scrub }
    );
  }
}

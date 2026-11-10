import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { createShapeMask, readVar, type ShapeMask } from "./shapes";

/** One tick per required field; the mark steps round the ring as they fill. */
export const DIAL_STEPS = 3;

type Timeline = gsap.core.Timeline;

const parts = (layer: HTMLElement) => ({
  lines: $$(layer, "[data-message-line]"),
  words: $$(layer, "[data-message-word]"),
  geo: $$(layer, "[data-message-geo]"),
  rules: $$(layer, "[data-message-rule]"),
  rise: $$(layer, "[data-message-rise]"),
});

/** The menu's entrance, plus the form's hairlines drawing in from the left. */
function enter(tl: Timeline, layer: HTMLElement, at: number) {
  const { lines, words, geo, rules, rise } = parts(layer);
  tl.fromTo(lines, { yPercent: 115, rotation: 6 }, { yPercent: 0, rotation: 0, duration: 1.1, ease: "power4.out", stagger: 0.06 }, at);
  words.forEach((word, i) => {
    // The width each word settles on lives in CSS, so a killed tween can't corrupt it.
    gsap.set(word, { clearProps: "--wdth" });
    tl.fromTo(word, { "--wdth": 62 }, { "--wdth": readVar(word, "--wdth", 100), duration: 1.4, ease: "expo.out" }, at + i * 0.06);
  });
  tl.fromTo(geo, { scale: 0.3, rotation: -120, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1.5, ease: "expo.out", stagger: 0.08 }, at - 0.1);
  if (rules.length) {
    tl.fromTo(rules, { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 1.1, ease: "expo.inOut", stagger: 0.06 }, at + 0.05);
  }
  tl.fromTo(rise, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.05 }, at + 0.25);
}

/** Everything leaves upward; the hairlines collapse into the right edge, as in the preloader. */
function leave(tl: Timeline, layer: HTMLElement) {
  const { lines, geo, rules, rise } = parts(layer);
  tl.to(lines, { yPercent: -115, duration: 0.45, ease: "power3.in", stagger: 0.03 }, 0)
    .to(rise, { yPercent: -40, opacity: 0, duration: 0.4, ease: "power3.in", stagger: 0.015 }, 0)
    .to(geo, { scale: 0.6, rotation: 60, opacity: 0, duration: 0.6, ease: "power3.in" }, 0);
  if (rules.length) tl.to(rules, { scaleX: 0, transformOrigin: "right center", duration: 0.5, ease: "expo.in" }, 0);
}

/** Back to the CSS resting state, for reduced motion and for the next entrance. */
function settle(layer: HTMLElement) {
  const { lines, words, geo, rules, rise } = parts(layer);
  gsap.set([...lines, ...words, ...geo, ...rules, ...rise], { clearProps: "all" });
}

/**
 * The messaging panel, in the menu's language.
 *   open    a circle grows out of the trigger's arrow until the panel is the
 *           screen; the title rises and turns into place while its width axis
 *           opens, the ring turns in behind it, hairlines and fields follow
 *   close   everything leaves upward and the circle shrinks back to the arrow
 *   reveal  on send, the contact scene's climax: a point of light appears on
 *           the send arrow and expands until the confirmation owns the frame
 *   dismiss the confirmation shrinks back into the send arrow
 *   dial    the ring's mark steps from tick to tick as required fields fill
 * With reduced motion every state simply appears and disappears.
 */
export function createMessageMotion(panel: HTMLElement, compose: HTMLElement, done: HTMLElement) {
  const dialEl = panel.querySelector<HTMLElement>("[data-message-dial]");
  const mask = createShapeMask(panel, "circle", { x: 0.95, y: 0.85 });
  const doneMask = createShapeMask(done, "circle", { x: 0.95, y: 0.85 });
  let tl: Timeline | null = null;
  let revealed = false;

  // Centre of the arrow inside the trigger, as fractions of the panel's box.
  const aim = (target: ShapeMask, origin: HTMLElement | null) => {
    const anchor = origin?.querySelector("[data-message-origin]") ?? origin;
    const r = anchor?.getBoundingClientRect();
    const box = panel.getBoundingClientRect();
    if (r && box.width && box.height) {
      target.state.x = (r.left + r.width / 2 - box.left) / box.width;
      target.state.y = (r.top + r.height / 2 - box.top) / box.height;
    }
    target.measure();
  };

  const hideDone = () => {
    revealed = false;
    gsap.set(done, { visibility: "hidden" });
    doneMask.state.cover = 0;
    doneMask.state.size = 0;
    doneMask.render();
    settle(done);
  };

  function open(origin: HTMLElement | null, reduced: boolean) {
    tl?.kill();
    hideDone();
    aim(mask, origin);
    gsap.set(panel, { visibility: "visible" });
    if (reduced) {
      mask.state.cover = 1;
      mask.render();
      settle(compose);
      return;
    }
    tl = gsap.timeline().to(mask.state, { cover: 1, duration: 0.95, ease: "expo.inOut", onUpdate: mask.render }, 0);
    enter(tl, compose, 0.3);
  }

  function close(origin: HTMLElement | null, reduced: boolean, onHidden: () => void) {
    tl?.kill();
    const hide = () => {
      gsap.set(panel, { visibility: "hidden" });
      mask.state.cover = 0;
      mask.render();
      hideDone();
      onHidden();
    };
    if (reduced) {
      hide();
      return;
    }
    aim(mask, origin);
    tl = gsap.timeline({ onComplete: hide });
    leave(tl, revealed ? done : compose);
    tl.to(mask.state, { cover: 0, duration: 0.8, ease: "expo.inOut", onUpdate: mask.render }, 0.15);
  }

  function reveal(origin: HTMLElement | null, reduced: boolean) {
    tl?.kill();
    revealed = true;
    aim(doneMask, origin);
    gsap.set(done, { visibility: "visible" });
    if (reduced) {
      doneMask.state.cover = 1;
      doneMask.render();
      settle(done);
      return;
    }
    tl = gsap
      .timeline()
      .to(doneMask.state, { size: 0.035, duration: 0.3, ease: "back.out(3)", onUpdate: doneMask.render }, 0)
      .to(doneMask.state, { cover: 1, duration: 0.95, ease: "expo.inOut", onUpdate: doneMask.render }, 0.2);
    enter(tl, done, 0.55);
  }

  function dismiss(origin: HTMLElement | null, reduced: boolean, onHidden: () => void) {
    tl?.kill();
    const hide = () => {
      hideDone();
      onHidden();
    };
    if (reduced) {
      hide();
      return;
    }
    aim(doneMask, origin);
    tl = gsap.timeline({ onComplete: hide });
    leave(tl, done);
    tl.to(doneMask.state, { cover: 0, size: 0, duration: 0.8, ease: "expo.inOut", onUpdate: doneMask.render }, 0.15);
  }

  function dial(ready: number) {
    if (!dialEl) return;
    gsap.to(dialEl, { rotation: (ready * 360) / DIAL_STEPS, duration: 0.9, ease: "expo.inOut", overwrite: "auto" });
  }

  // The clip-paths are in pixels: keep them covering the box through rotation and resizes.
  const onResize = () => {
    mask.measure();
    doneMask.measure();
  };
  window.addEventListener("resize", onResize, { passive: true });

  return {
    open,
    close,
    reveal,
    dismiss,
    dial,
    kill: () => {
      tl?.kill();
      window.removeEventListener("resize", onResize);
      if (dialEl) gsap.killTweensOf(dialEl);
      gsap.set([panel, done], { clearProps: "clipPath,visibility" });
    },
  };
}

export type MessageMotion = ReturnType<typeof createMessageMotion>;

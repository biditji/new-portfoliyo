import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { readVar } from "./shapes";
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

/* Stack timeline, in screens of scroll. .skills' CSS height is built from the same numbers. */
const STACK = { arrive: 1, step: 0.62, open: 0.36, close: 0.22, tail: 0.4 };

/**
 * Skills: createPush at full length. A hairline sits between the two title
 * words. Each group opens out of it in turn and pushes the title out of the
 * frame; a difference-blended window travels with the opening edge, inverting
 * the group being typeset, and closes on the last one.
 *
 * The rows rest in their final layout, so everything here is an offset from
 * that layout. It is all derived from one state object (how open each row is)
 * and the measured row heights, which keeps the push rigid: nothing can drift
 * off the window's edges, and a resize only needs a new measure().
 */
export function createStack(scene: HTMLElement, { compact = false } = {}) {
  const stage = scene.querySelector<HTMLElement>("[data-skills-stage]");
  const frame = scene.querySelector<HTMLElement>("[data-skills-frame]");
  const bar = scene.querySelector<HTMLElement>("[data-skills-bar]");
  const rows = $$(scene, "[data-skill-row]");
  if (!stage || !frame || !bar || !rows.length) return;

  const up = $$(scene, "[data-skills-push='up']");
  const down = $$(scene, "[data-skills-push='down']");
  const stepEl = scene.querySelector<HTMLElement>("[data-skills-step]");
  const progressEl = scene.querySelector<HTMLElement>("[data-skills-progress]");

  const open = rows.map(() => ({ value: 0 }));
  const closing = { value: 0 };

  let frameHeight = 0;
  let line = 0; // the hairline, in px from the top of the frame
  let share = 0.5; // the part of every opening that travels upward
  let heights: number[] = [];
  let tops: number[] = [];

  // A shut row collapses to a corner: a zero-height strip still leaks slivers of its type.
  const SHUT = "inset(0px 100% 100% 0px)";
  // First writes go through gsap so reverting the context removes them.
  gsap.set(rows, { y: 0, clipPath: SHUT });
  gsap.set(bar, { y: 0, scaleY: 0 });
  gsap.set([...up, ...down], { y: 0 });

  const setRowY = rows.map((row) => gsap.quickSetter(row, "y", "px"));
  const setUp = gsap.quickSetter(up, "y", "px");
  const setDown = gsap.quickSetter(down, "y", "px");
  const setBarY = gsap.quickSetter(bar, "y", "px");
  const setBarScale = gsap.quickSetter(bar, "scaleY");
  const setProgress = progressEl ? gsap.quickSetter(progressEl, "scaleX") : null;
  const clips = rows.map(() => SHUT);

  const render = () => {
    let opened = 0;
    let trailing = 0;
    rows.forEach((_, i) => {
      opened += open[i].value * heights[i];
      // The window's back edge follows the next row's opening, then the close.
      trailing += (i < rows.length - 1 ? open[i + 1].value : closing.value) * heights[i];
    });

    const top = line - share * opened;
    let cursor = top;
    rows.forEach((row, i) => {
      const o = open[i].value;
      const h = heights[i];
      const shut = h * (1 - o);
      // While a row opens its type holds still and the window opens over it.
      setRowY[i](cursor - share * shut - tops[i]);
      const clip = o >= 1 ? "none" : shut > h - 1 ? SHUT : `inset(${share * shut}px 0px ${(1 - share) * shut}px 0px)`;
      if (clip !== clips[i]) {
        clips[i] = clip;
        row.style.clipPath = clip;
      }
      cursor += o * h;
    });

    setUp(-share * opened);
    setDown((1 - share) * opened);
    setBarY(top + trailing);
    setBarScale(Math.max(1, opened - trailing) / frameHeight);
  };

  const measure = () => {
    frameHeight = frame.offsetHeight;
    heights = rows.map((row) => row.offsetHeight);
    tops = rows.map((row) => row.offsetTop);
    line = (frameHeight * readVar(stage, "--cy", 45)) / 100;
    share = line / (heights.reduce((sum, h) => sum + h, 0) || 1);
    render();
  };

  const { arrive, step, tail } = STACK;
  const settled = arrive + rows.length * step;
  let shown = 0;

  const update = () => {
    render();
    setProgress?.(gsap.utils.clamp(0, 1, (tl.time() - arrive) / (settled - arrive)));
    const opened = open.filter(({ value }) => value > 0.5).length;
    if (opened !== shown && stepEl) {
      shown = opened;
      stepEl.textContent = String(opened).padStart(2, "0");
    }
  };

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    onUpdate: update,
    scrollTrigger: {
      trigger: scene,
      start: "top bottom",
      end: "bottom bottom",
      scrub: 0.7,
      onRefresh: measure,
    },
  });

  /* arrive: the title drifts into alignment and the hairline draws between its words */
  const drift = compact ? 16 : 26;
  const [firstWord] = up;
  const [secondWord] = down;
  // fromTo throughout: from() end values get re-recorded wrongly on refresh in scrubbed timelines
  tl.fromTo(firstWord, { xPercent: -drift }, { xPercent: 0, duration: 0.8, ease: "power2.out" }, 0.1)
    .fromTo(secondWord, { xPercent: drift }, { xPercent: 0, duration: 0.8, ease: "power2.out" }, 0.1)
    .fromTo(scene.querySelector("[data-skills-total]"), { rotation: -90 }, { rotation: 0, duration: 0.5, ease: "power2.out" }, 0.45)
    .fromTo(scene.querySelector("[data-skills-intro]"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.6)
    .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 0.45);

  /* open: one row per step; its words slide home and its glyphs turn into place */
  rows.forEach((row, i) => {
    const at = arrive + i * step;
    tl.fromTo(open[i], { value: 0 }, { value: 1, duration: STACK.open, ease: "power2.inOut" }, at);
    $$(row, "[data-skill-tool]").forEach((tool, j) => {
      tl.fromTo(
        tool,
        { xPercent: (j % 2 === 0 ? -1 : 1) * (compact ? 12 : 34) },
        { xPercent: 0, duration: STACK.open + 0.08, ease: "power3.out" },
        at + 0.02 + j * 0.012
      );
    });
    tl.fromTo(
      $$(row, "[data-skill-glyph]"),
      { scale: 0, rotation: -180 },
      { scale: 1, rotation: 0, duration: STACK.open, stagger: 0.02, ease: "power3.out" },
      at + 0.08
    );
  });

  /* close: the window's back edge catches the front one; the frame holds the index */
  tl.fromTo(closing, { value: 0 }, { value: 1, duration: STACK.close, ease: "power2.inOut" }, settled).to({}, { duration: tail - STACK.close });

  measure();
}

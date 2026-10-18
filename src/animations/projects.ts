import { gsap, ScrollTrigger } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { createShapeMask, type ShapeKind, type ShapeMask } from "./shapes";
import { sceneScrollTop, scrollToTarget } from "./transitions";

/**
 * Per-project composition. The layout letter selects a CSS arrangement of
 * number / title / details (.project--a … --f); the rest drives the mask.
 */
export type Composition = {
  layout: "a" | "b" | "c" | "d" | "e" | "f";
  shape: ShapeKind;
  /** Centre of the mask on desktop, as fractions of the stage. */
  at: [number, number];
  /** Resting radius, as a fraction of the stage's shorter side. */
  size: number;
  /** Mask rotation: entering → resting → covering. */
  rot: [number, number, number];
  /** Axis the title lines travel along (vertical titles travel on y). */
  axis?: "x" | "y";
};

export const COMPOSITIONS: Composition[] = [
  { layout: "a", shape: "circle", at: [0.7, 0.56], size: 0.21, rot: [0, 0, 0] },
  { layout: "b", shape: "triangle", at: [0.4, 0.56], size: 0.31, rot: [-90, 0, 90], axis: "y" },
  { layout: "c", shape: "band", at: [0.5, 0.56], size: 0.075, rot: [-24, -7, 0] },
  { layout: "d", shape: "diamond", at: [0.68, 0.42], size: 0.25, rot: [-45, 0, 45] },
  { layout: "e", shape: "circle", at: [0.3, 0.5], size: 0.21, rot: [0, 0, 0] },
  { layout: "f", shape: "hexagon", at: [0.5, 0.52], size: 0.22, rot: [180, 270, 360] },
];

export const compositionFor = (index: number) => COMPOSITIONS[index % COMPOSITIONS.length];

/** Timeline units per project; also the scroll length of one project (see .reel height). */
const SEG = 1;

/**
 * The work reel: one sticky stage, one scrubbed timeline, every project in
 * the same frame. Each project owns one unit of the timeline:
 *
 *   0.00  enter   the number crashes in from 4×, the title slides in from
 *                 opposite sides, the mask opens to its resting size
 *   0.36  expand  the mask grows to full-bleed while rotating, the media
 *                 settles from 1.2 to 1 and floods from grey into colour,
 *                 the title travels across the image
 *   0.58  detail  description, facts and links rise in
 *   0.84  exit    the type leaves upward and the mask collapses with a turn
 *
 * Only the current project takes pointer events; keyboard focus inside a
 * hidden project scrolls the reel to it.
 */
export function createReel(scene: HTMLElement, { compact = false } = {}) {
  const stage = scene.querySelector<HTMLElement>("[data-reel-stage]");
  const items = $$(scene, "[data-project]");
  if (!stage || !items.length) return () => {};

  const W = () => stage.offsetWidth;
  const H = () => stage.offsetHeight;
  const tl = gsap.timeline({ defaults: { ease: "none" } });
  const masks: ShapeMask[] = [];

  items.forEach((item, i) => {
    const maskEl = item.querySelector<HTMLElement>("[data-project-mask]");
    if (!maskEl) return;
    const comp = compositionFor(i);
    const o = i * SEG;
    const dir = i % 2 === 0 ? 1 : -1;
    const axis = compact ? "x" : (comp.axis ?? "x");
    const span = () => (axis === "x" ? W() : H());

    const media = item.querySelector<HTMLElement>("[data-project-media]");
    const shade = item.querySelector<HTMLElement>("[data-project-shade]");
    const num = item.querySelector<HTMLElement>("[data-project-num]");
    const cat = item.querySelector<HTMLElement>("[data-project-cat]");
    const details = item.querySelector<HTMLElement>("[data-project-details]");
    const lines = $$(item, "[data-project-line]");
    const side = (j: number) => (j % 2 === 0 ? -1 : 1) * dir;

    const [x, y] = compact ? [0.5, 0.55] : comp.at;
    const size = compact ? (comp.shape === "band" ? 0.1 : 0.3) : comp.size;
    const mask = createShapeMask(maskEl, comp.shape, { x, y, size: 0, rot: comp.rot[0] });
    masks.push(mask);
    // Media waits in monochrome; colour floods in as the mask takes the frame.
    if (media) gsap.set(media, { filter: "grayscale(1)" });

    /* enter */
    tl.fromTo(num, { scale: 4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "power3.out" }, o);
    lines.forEach((line, j) => {
      tl.fromTo(
        line,
        { [axis]: () => side(j) * span() * 0.8, opacity: 0 },
        { [axis]: 0, opacity: 1, duration: 0.32, ease: "power3.out" },
        o + 0.02 + j * 0.04
      );
    });
    tl.fromTo(
      mask.state,
      { size: 0, cover: 0, rot: comp.rot[0] },
      { size, rot: comp.rot[1], duration: 0.32, ease: "power3.out", onUpdate: mask.render },
      o + 0.06
    )
      .fromTo(media, { scale: 1.45 }, { scale: 1.2, duration: 0.32, ease: "power3.out" }, o + 0.06)
      .fromTo(cat, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, o + 0.2);

    /* expand */
    tl.to(mask.state, { cover: 1, rot: comp.rot[2], duration: 0.3, ease: "power2.inOut", onUpdate: mask.render }, o + 0.36)
      .to(media, { scale: 1, duration: 0.34, ease: "power1.out" }, o + 0.36)
      .to(media, { filter: "grayscale(0)", duration: 0.26 }, o + 0.4)
      .fromTo(shade, { opacity: 0 }, { opacity: 0.7, duration: 0.22 }, o + 0.44);
    // The number turns on its side (no room for that above a phone title).
    if (!compact) tl.to(num, { rotation: 90 * dir, duration: 0.3, ease: "power2.inOut" }, o + 0.36);
    // Vertical titles already run the full height, so they travel less.
    const travel = axis === "y" ? 0.05 : 0.14;
    lines.forEach((line, j) => {
      tl.to(line, { [axis]: () => -side(j) * span() * travel, duration: 0.5 }, o + 0.36);
    });
    tl.fromTo(details, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, o + 0.58);

    /* exit */
    const leaving = [num, cat, details, ...lines].filter((el): el is HTMLElement => el !== null);
    tl.to(leaving, { opacity: 0, y: () => -H() * 0.06, duration: 0.1, stagger: 0.012, ease: "power2.in" }, o + 0.84)
      .to(
        mask.state,
        { cover: 0, size: 0, rot: comp.rot[2] + 90 * dir, duration: 0.16, ease: "power2.in", onUpdate: mask.render },
        o + 0.86
      )
      .to(media, { scale: 1.3, duration: 0.16, ease: "power2.in" }, o + 0.86);
  });

  tl.to({}, { duration: 0.06 });
  const total = tl.duration();

  /* active project: pointer events, counter, video ----------------------- */

  const current = stage.querySelector<HTMLElement>("[data-reel-current]");
  const bar = stage.querySelector<HTMLElement>("[data-reel-progress]");
  const setBar = bar ? gsap.quickSetter(bar, "scaleX") : null;
  let active = -1;
  let inView = false;

  const videoOf = (i: number) => items[i]?.querySelector("video") ?? null;
  const syncVideo = () => {
    items.forEach((_, i) => {
      const video = videoOf(i);
      if (!video) return;
      if (inView && i === active) {
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    });
  };

  const setActive = (next: number) => {
    if (next !== active) {
      active = next;
      items.forEach((item, k) => item.classList.toggle("is-active", k === next));
      if (current) current.textContent = String(next + 1).padStart(2, "0");
    }
    syncVideo();
  };

  const st = ScrollTrigger.create({
    trigger: scene,
    start: "top top",
    end: "bottom bottom",
    animation: tl,
    scrub: 0.6,
    invalidateOnRefresh: true,
    onRefresh: () => masks.forEach((mask) => mask.measure()),
    onToggle: (self) => {
      inView = self.isActive;
      setActive(Math.max(0, active));
    },
    onUpdate: (self) => {
      setBar?.(self.progress);
      setActive(gsap.utils.clamp(0, items.length - 1, Math.floor((self.progress * total) / SEG)));
    },
  });

  // Keyboard: focusing into a project that is not on screen scrolls the reel to it.
  const onFocusIn = (e: FocusEvent) => {
    const item = (e.target as HTMLElement).closest<HTMLElement>("[data-project]");
    const i = item ? items.indexOf(item) : -1;
    if (i < 0) return;
    const t = st.progress * total;
    if (t > i * SEG + 0.6 && t < i * SEG + 0.84) return;
    scrollToTarget(sceneScrollTop(scene, stage, (i * SEG + 0.72) / total), { duration: 1.1 });
  };
  stage.addEventListener("focusin", onFocusIn);

  return () => {
    stage.removeEventListener("focusin", onFocusIn);
    items.forEach((item, i) => {
      item.classList.remove("is-active");
      videoOf(i)?.pause();
    });
  };
}

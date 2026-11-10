import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { createShapeMask } from "./shapes";

/** Seconds each project holds in the lens. */
const HOLD = 3.2;
/** Paper rim left around the media, as a fraction of the disc's radius. */
const RIM = 0.035;
/** Side of the media frame relative to the disc: room for the lens to drift over it. */
const OVERSCAN = 1.4;
/** How far the lens leans toward the pointer, as a fraction of the pointer's offset. */
const PULL = 0.1;
/** The media follows the lens at this rate, so the lens slides across the image. */
const MEDIA_FOLLOW = 0.7;

const SHOWN = "inset(0% 0% 0% 0%)";
const HIDDEN = "inset(100% 0% 0% 0%)";

/**
 * The opening scene: hero → lens → manifesto.
 *
 * Geometry comes from one place: the [data-port] slot in the poster grid. Its
 * box gives the circle's centre and radius, and the hairlines and ring are its
 * children, so the CSS layout is the only thing that places them.
 *
 * Intro (time based, paused until the preloader clears):
 *   1. the frame is almost empty, the hairlines open out of the slot's centre
 *   2. the metadata rises out of its masks
 *   3. three giant words fly in from outside the frame at different speeds
 *      while every letter scales 0.2 → 1 (they overlap on the way in)
 *   4. the lens rolls into the composition from the right, then starts cycling
 *      through the work; the mark on the ring steps once per project
 *
 * Scroll (scrubbed across the sticky stage):
 *   the words split up (one is pushed out, one turns onto the vertical hairline
 *   and leaves, one scales through the camera with its letters spreading) while
 *   the media irises shut and the paper circle expands to cover the frame. The
 *   circle is a clip-path on the next section, so once it fills the screen the
 *   manifesto is already there.
 *
 * The hero layer uses mix-blend-mode: difference, so everything crossing the
 * circle inverts. Intro tweens move inner wrappers, scroll tweens move outer
 * wrappers: the two never fight over one element.
 */
export function createOpening(root: HTMLElement, { compact = false, pointer = false } = {}) {
  const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  const stage = root.querySelector<HTMLElement>("[data-stage]");
  const reveal = root.querySelector<HTMLElement>("[data-reveal]");
  const port = root.querySelector<HTMLElement>("[data-port]");
  const lensEl = root.querySelector<HTMLElement>("[data-lens]");
  const frame = root.querySelector<HTMLElement>("[data-lens-frame]");
  const geo = root.querySelector<HTMLElement>("[data-geo]");
  if (!stage || !reveal || !port || !lensEl || !frame || !geo) return { intro, dispose: () => {} };

  const word = (name: string) => root.querySelector<HTMLElement>(`[data-hero-word="${name}"]`);
  const inner = (el: HTMLElement | null) => el?.querySelector<HTMLElement>("[data-hero-word-in]") ?? null;
  const chars = (el: HTMLElement | null) => (el ? $$(el, "[data-hero-char]") : []);

  const build = word("build");
  const digital = word("digital");
  const experiences = word("experiences");
  const words = [build, digital, experiences].filter((el): el is HTMLElement => el !== null);

  const ring = root.querySelector<HTMLElement>("[data-geo-ring]");
  const ringInner = root.querySelector<HTMLElement>("[data-geo-ring-in]");
  const dial = root.querySelector<HTMLElement>("[data-port-dial]");
  const lineWraps = $$(root, "[data-geo-line]");
  const groups = $$(root, "[data-hero-group]");
  const meta = $$(root, "[data-hero-meta]");
  const shots = $$(lensEl, "[data-shot]");
  const captionLines = $$(root, "[data-port-line]");
  const captionIndex = root.querySelector<HTMLElement>("[data-port-index]");
  const captionTitle = root.querySelector<HTMLElement>("[data-port-title]");
  const captionCat = root.querySelector<HTMLElement>("[data-port-cat]");
  const statement = $$(reveal, "[data-statement-line]");
  const revealMeta = $$(reveal, "[data-reveal-meta]");

  const W = () => stage.offsetWidth;
  const H = () => stage.offsetHeight;

  /* Lens ------------------------------------------------------------------- */

  // The masks are derived from these every render, so a resize only has to
  // update `rest`: no tween ever holds a stale pixel or fraction.
  const rest = { x: 0.5, y: 0.5, size: 0 };
  const enter = { x: 0, size: 0 };
  const pull = { x: 0, y: 0, weight: 1 };
  const iris = { value: 1 };

  const mask = createShapeMask(reveal, "circle", { size: 0 });
  const lens = createShapeMask(lensEl, "circle", { size: 0 });

  gsap.set(geo, { x: 0, y: 0 });
  gsap.set(frame, { x: 0, y: 0 });
  const setGeoX = gsap.quickSetter(geo, "x", "px");
  const setGeoY = gsap.quickSetter(geo, "y", "px");
  const setFrameX = gsap.quickSetter(frame, "x", "px");
  const setFrameY = gsap.quickSetter(frame, "y", "px");

  let boxW = 1;
  let boxH = 1;

  const render = () => {
    const leanX = pull.x * pull.weight;
    const leanY = pull.y * pull.weight;
    mask.state.x = lens.state.x = rest.x + enter.x + leanX;
    mask.state.y = lens.state.y = rest.y + leanY;
    mask.state.size = rest.size * enter.size;
    lens.state.size = mask.state.size * (1 - RIM) * iris.value;
    mask.render();
    lens.render();
    setGeoX(leanX * boxW);
    setGeoY(leanY * boxH);
    setFrameX(leanX * boxW * MEDIA_FOLLOW);
    setFrameY(leanY * boxH * MEDIA_FOLLOW);
  };

  const measure = () => {
    const box = stage.getBoundingClientRect();
    const slot = port.getBoundingClientRect();
    if (!box.width || !box.height || !slot.width) return;
    boxW = box.width;
    boxH = box.height;
    const cx = slot.left + slot.width / 2 - box.left;
    const cy = slot.top + slot.height / 2 - box.top;
    rest.x = cx / boxW;
    rest.y = cy / boxH;
    rest.size = slot.width / 2 / Math.min(boxW, boxH);
    const side = slot.width * OVERSCAN;
    gsap.set(frame, { left: cx - side / 2, top: cy - side / 2, width: side, height: side });
    mask.measure();
    lens.measure();
    render();
  };

  measure();
  // Webfonts and the phone toolbar change the poster's height without a window resize.
  const observer = new ResizeObserver(measure);
  observer.observe(port);

  /* Work cycle -------------------------------------------------------------- */

  let current = 0;
  let depth = 1;
  let started = false;
  let hovering = false;
  let onStage = true;
  let step: gsap.core.Timeline | null = null;

  const writeCaption = (i: number) => {
    const { title = "", cat = "" } = shots[i]?.dataset ?? {};
    if (captionIndex) captionIndex.textContent = String(i + 1).padStart(2, "0");
    if (captionTitle) captionTitle.textContent = title;
    if (captionCat) captionCat.textContent = cat;
  };
  writeCaption(0);

  gsap.set(shots, { clipPath: HIDDEN, zIndex: 0 });
  gsap.set(shots[0], { clipPath: SHOWN, zIndex: 1 });
  if (dial) gsap.set(dial, { rotation: 0 });

  const syncCycle = () => {
    wait.paused(!(started && onStage && !hovering));
  };

  const advance = () => {
    const next = (current + 1) % shots.length;
    const outgoing = shots[current];
    const incoming = shots[next];
    current = next;
    step = gsap
      .timeline({
        onComplete: () => {
          gsap.set(outgoing, { clipPath: HIDDEN });
          wait.restart(true);
          syncCycle();
        },
      })
      .set(incoming, { zIndex: ++depth }, 0)
      .fromTo(incoming, { clipPath: HIDDEN }, { clipPath: SHOWN, duration: 1.1, ease: "expo.inOut" }, 0)
      .fromTo(incoming, { scale: 1.3 }, { scale: 1, duration: 1.7, ease: "expo.out" }, 0.2)
      .to(captionLines, { yPercent: -110, duration: 0.4, ease: "power3.in", stagger: 0.03 }, 0)
      .call(() => writeCaption(next), undefined, 0.5)
      .fromTo(captionLines, { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: "power3.out", stagger: 0.04 }, 0.5);
    if (dial) step.to(dial, { rotation: `+=${360 / shots.length}`, duration: 1.1, ease: "expo.inOut" }, 0);
  };

  const wait = gsap.delayedCall(HOLD, advance);
  wait.pause();

  const onFrameEnter = () => {
    hovering = true;
    syncCycle();
  };
  const onFrameLeave = () => {
    hovering = false;
    syncCycle();
  };
  frame.addEventListener("pointerenter", onFrameEnter);
  frame.addEventListener("pointerleave", onFrameLeave);

  /* Pointer: the lens leans toward the mouse, inverting whatever it reaches -- */

  const pullX = gsap.quickTo(pull, "x", { duration: 1.4, ease: "power3", onUpdate: render });
  const pullY = gsap.quickTo(pull, "y", { duration: 1.4, ease: "power3", onUpdate: render });
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pullX((e.clientX / boxW - rest.x) * PULL);
    pullY((e.clientY / boxH - rest.y) * PULL);
  };
  if (pointer) window.addEventListener("pointermove", onPointerMove, { passive: true });

  /* Intro ------------------------------------------------------------------ */

  intro
    .from($$(root, "[data-geo-draw='x']"), { scaleX: 0, duration: 1.8, ease: "expo.inOut" }, 0)
    .from($$(root, "[data-geo-draw='y']"), { scaleY: 0, duration: 1.8, ease: "expo.inOut" }, 0.1)
    .from(meta, { yPercent: 110, duration: 1.1, ease: "power3.out", stagger: 0.045 }, 0.15)
    .from($$(root, "[data-hero-dot]"), { scale: 0, duration: 0.9, ease: "back.out(2)" }, 0.7)
    .from(inner(build), { x: () => -W() * 0.95, duration: 1.9 }, 0.32)
    .from(chars(build), { scale: 0.2, duration: 1.6, stagger: { each: 0.055, from: "end" } }, 0.32)
    .from(inner(digital), { x: () => W() * 0.95, duration: 2 }, 0.48)
    .from(chars(digital), { scale: 0.2, duration: 1.6, stagger: 0.045 }, 0.48)
    .from(inner(experiences), { y: () => H() * 0.85, duration: 2 }, 0.62)
    .from(chars(experiences), { scale: 0.2, yPercent: 45, duration: 1.7, stagger: { each: 0.035, from: "center" } }, 0.62)
    .fromTo(
      enter,
      { x: () => 1.45 - rest.x, size: 0 },
      { x: 0, size: 1, duration: 1.8, ease: "expo.out", onUpdate: render },
      1.05
    )
    .from(shots[0], { scale: 1.35, duration: 2.2 }, 1.05)
    .from(ringInner, { scale: 0, rotation: -180, duration: 2.2 }, 1.1)
    .eventCallback("onComplete", () => {
      started = true;
      syncCycle();
    });

  /* Scroll ----------------------------------------------------------------- */

  // DIGITAL lands on the vertical hairline, its middle on the lens's centre.
  const toAxis = (el: HTMLElement) => ({
    x: port.offsetLeft + port.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2),
    y: port.offsetTop + port.offsetHeight / 2 - (el.offsetTop + el.offsetHeight / 2),
  });

  const scroll = gsap
    .timeline({
      defaults: { ease: "none" },
      onUpdate: render,
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.8,
        invalidateOnRefresh: true,
        onRefresh: measure,
        onUpdate: (self) => {
          const visible = self.progress < 0.45;
          if (visible !== onStage) {
            onStage = visible;
            syncCycle();
          }
        },
      },
    })
    // calm breaks: metadata leaves, the geometry starts to turn, the lens stops leaning
    .to(pull, { weight: 0, duration: 0.06 }, 0)
    .to(groups, { autoAlpha: 0, y: () => -H() * 0.04, duration: 0.14, ease: "power1.in", stagger: 0.02 }, 0)
    .to(lineWraps, { rotation: (i: number) => (i === 0 ? -12 : 18), duration: 0.5 }, 0)
    .to(ring, { scale: compact ? 2.4 : 3.4, rotation: 220, duration: 0.6 }, 0)
    // tension: the words rearrange at different speeds
    .to(build, { x: () => -W() * 0.75, scale: 1.35, duration: 0.55, ease: "power1.in" }, 0)
    .to(
      digital,
      {
        x: () => (digital ? toAxis(digital).x : 0),
        y: () => (digital ? toAxis(digital).y : 0),
        rotation: 90,
        duration: 0.4,
        ease: "power2.inOut",
      },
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
    // the work closes to a point while the paper opens around it
    .to(iris, { value: 0, duration: 0.34, ease: "power2.in" }, 0.06)
    .to(frame, { scale: 1.25, duration: 0.34, ease: "power2.in" }, 0.06)
    // explosion: the circle takes the frame
    .to(mask.state, { cover: 1, duration: 0.5, ease: "power3.in" }, 0.1)
    .to([...words, geo], { autoAlpha: 0, duration: 0.05 }, 0.58)
    .to({}, { duration: 0.12 }, 0.88);

  // reveal: the manifesto was inside the circle all along. One tween per line,
  // not a stagger: a staggered fromTo only holds its first target at the start
  // state, which would leave the other lines in plain view behind the circle.
  statement.forEach((line, i) => {
    scroll.fromTo(line, { yPercent: 112 }, { yPercent: 0, duration: 0.24, ease: "power3.out" }, 0.6 + i * 0.07);
  });
  revealMeta.forEach((line, i) => {
    scroll.fromTo(line, { yPercent: 110 }, { yPercent: 0, duration: 0.2, ease: "power3.out" }, 0.7 + i * 0.05);
  });

  return {
    intro,
    dispose() {
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      frame.removeEventListener("pointerenter", onFrameEnter);
      frame.removeEventListener("pointerleave", onFrameLeave);
      // Created after the context finished, so reverting it can't reach these.
      wait.kill();
      step?.kill();
      gsap.set([...shots, ...captionLines, ...(dial ? [dial] : [])], { clearProps: "all" });
    },
  };
}

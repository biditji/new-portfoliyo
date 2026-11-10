import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { MQ, matches } from "@/lib/media";
import { createShapeMask } from "./shapes";

/* Timeline, in screens of scroll. .xp's CSS height is built from the same numbers. */
const DIAL = { arrive: 1, hold: 0.2, step: 0.72, tail: 0.3 };
/** How long the clock takes to run back from one stop to the next. */
const TRAVEL = 0.3;
/** When, into its step, a new role starts to arrive. */
const SWAP = 0.12;
/** Degrees the mark turns over the whole axis: it rolls along the hairline. */
const ROLL = 720;

/** Far enough above its mask that nothing leaks in: a comma hangs below the line box. */
const HIDDEN = -130;

const MIN_WDTH = 62;
const MAX_WDTH = 125;
/** Past this, a short line stops growing and rests short of the far margin. */
const MAX_GROWTH = 1.2;
/**
 * Left side bearing per em of a stem at a width, measured from the rendered font.
 * .xp__line pulls the line back by the same amount, so it opens on the margin.
 */
const bearing = (wdth: number) => 0.052 + (wdth - 70) * 0.00077;
/** A stop's turn on the axis, snapped so the mark always rests square. */
const turnAt = (at: number) => Math.round((at * ROLL) / 90) * 90;

/**
 * Sets a line to run margin to margin using the width axis, so every role keeps
 * nearly the same height: short ones open up, long ones condense. Font size only
 * takes up what the axis can't reach. The line must be `width: max-content`.
 */
function fitLine(line: HTMLElement, measure: number) {
  line.style.removeProperty("font-size");
  const base = parseFloat(getComputedStyle(line).fontSize);
  const targetAt = (wdth: number) => measure + base * bearing(wdth);
  const widthAt = (wdth: number) => {
    line.style.setProperty("--wdth", String(wdth));
    return line.getBoundingClientRect().width;
  };
  const narrow = widthAt(MIN_WDTH);
  const wide = widthAt(MAX_WDTH);
  const wdth = gsap.utils.clamp(
    MIN_WDTH,
    MAX_WDTH,
    MIN_WDTH + ((targetAt(90) - narrow) / (wide - narrow)) * (MAX_WDTH - MIN_WDTH)
  );
  const fitted = widthAt(wdth);
  line.style.fontSize = `${Math.min(base * MAX_GROWTH, (base * targetAt(wdth)) / fitted)}px`;
}

function clearFit(line: HTMLElement) {
  line.style.removeProperty("--wdth");
  line.style.removeProperty("font-size");
}

/**
 * Experience: the manifesto's hairline, drawn to scale. The line is a calendar
 * with the year above it and the role below it; scroll runs the clock back.
 *
 *   arrive   the line draws, the digits rise behind it, the title drops out of it
 *   travel   the digits roll through every year in between (the gaps are real),
 *            the mark rolls along the line to the stop
 *   swap     the old role falls out of the frame, the new one falls out of the line
 *   lens     study is on paper: the mark rounds into a point of light that opens
 *            over the frame, as in the contact scene, and closes on the next stop
 *
 * The lens is a difference layer, as in the skills stack, so the type inverts
 * without a second copy of the composition. It closes before the frame leaves,
 * so the seam with the next (black) section stays invisible.
 */
export function createDial(scene: HTMLElement, { compact = false } = {}) {
  const stage = scene.querySelector<HTMLElement>("[data-xp-stage]");
  const axis = scene.querySelector<HTMLElement>("[data-xp-axis]");
  const axisLine = scene.querySelector<HTMLElement>("[data-xp-axis-line]");
  const rail = scene.querySelector<HTMLElement>("[data-xp-rail]");
  const mark = scene.querySelector<HTMLElement>("[data-xp-mark]");
  const lens = scene.querySelector<HTMLElement>("[data-xp-lens]");
  const title = scene.querySelector<HTMLElement>("[data-xp-title]");
  const intro = scene.querySelector<HTMLElement>("[data-xp-intro]");
  const stepEl = scene.querySelector<HTMLElement>("[data-xp-step]");
  const items = $$(scene, "[data-xp-item]");
  if (!stage || !axis || !axisLine || !rail || !mark || !lens || !title || !intro || !items.length) return;

  const roles = $$(scene, "[data-xp-role]");
  const strips = $$(scene, "[data-xp-strip]");
  const ticks = $$(scene, "[data-xp-tick]");

  const stops = items.map((item) => ({
    at: Number(item.dataset.xpAt),
    year: item.dataset.xpYear ?? "",
    paper: item.dataset.xpKind === "Education",
    digits: Array.from(item.dataset.xpYear ?? "", Number),
    role: item.querySelector<HTMLElement>("[data-xp-role]"),
    facts: $$(item, "[data-xp-fact]"),
  }));
  const [firstStop] = stops;

  /* layout ---------------------------------------------------------------- */

  const mask = createShapeMask(lens, "circle", { x: 1, y: 0.5, size: 0 });
  const lensAt = { value: firstStop.at };
  let axisLeft = 0;
  let axisWidth = 0;
  let stageWidth = 1;

  const renderLens = () => {
    mask.state.x = (axisLeft + lensAt.value * axisWidth) / stageWidth;
    mask.render();
  };

  const measure = () => {
    const box = stage.getBoundingClientRect();
    const line = axis.getBoundingClientRect();
    stageWidth = box.width || 1;
    axisLeft = line.left - box.left;
    axisWidth = line.width;
    mask.state.y = (line.top - box.top) / (box.height || 1);
    mask.measure();
    renderLens();

    // One justified line in landscape. Portrait wraps the roles; only the title stays on one line.
    const landscape = matches(MQ.landscape);
    roles.forEach((role) => (landscape ? fitLine(role, axisWidth) : clearFit(role)));
    fitLine(title, axisWidth);
  };

  /* resting state ---------------------------------------------------------- */

  // First writes go through gsap so reverting the context removes them.
  gsap.set(rail, { xPercent: firstStop.at * 100 });
  gsap.set(mark, { rotation: turnAt(firstStop.at), borderRadius: "0%" });
  strips.forEach((strip, column) => gsap.set(strip, { yPercent: -10 * firstStop.digits[column] }));

  /* step counter + active tick --------------------------------------------- */

  const first = DIAL.arrive + DIAL.hold;
  const settled = first + stops.length * DIAL.step;
  const total = settled + DIAL.tail;
  let shown = -2;

  const update = () => {
    renderLens();
    // Counts over with the swap: as the new role starts to arrive, just after its step begins.
    const next = gsap.utils.clamp(-1, stops.length - 1, Math.floor((tl.time() - first - SWAP) / DIAL.step));
    if (next === shown) return;
    shown = next;
    if (stepEl) stepEl.textContent = String(next + 1).padStart(2, "0");
    const year = stops[Math.max(0, next)].year;
    ticks.forEach((tick) => tick.classList.toggle("is-active", tick.dataset.xpTick === year));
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

  /* arrive: everything comes out of the line, finishing as the stage pins ---- */

  // fromTo throughout: from() end values get re-recorded wrongly on refresh in scrubbed timelines
  tl.fromTo(axisLine, { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 0.42)
    .fromTo(ticks, { opacity: 0 }, { opacity: 1, duration: 0.16, stagger: 0.03 }, 0.58)
    .fromTo($$(scene, "[data-xp-digit]"), { yPercent: 110 }, { yPercent: 0, duration: 0.42, stagger: 0.04, ease: "power3.out" }, 0.46)
    .fromTo(title, { yPercent: HIDDEN }, { yPercent: 0, duration: 0.34, ease: "power3.out" }, 0.62)
    .fromTo(mark, { scale: 0 }, { scale: 1, duration: 0.2, ease: "back.out(3)" }, 0.76)
    .fromTo(intro, { opacity: 0 }, { opacity: 1, duration: 0.14 }, 0.82);

  /* one stop per step --------------------------------------------------------- */

  const travel = { duration: TRAVEL, ease: "power2.inOut", immediateRender: false };

  stops.forEach((stop, i) => {
    const t = first + i * DIAL.step;
    const prev = stops[i - 1];

    // The frame leaves in the direction time is running: down, out of the line's reach.
    tl.to(prev ? prev.role : title, { yPercent: 112, duration: 0.14, ease: "power2.in" }, t).to(
      prev ? prev.facts : intro,
      { opacity: 0, duration: 0.08, ease: "power1.in" },
      t
    );

    if (prev) {
      tl.fromTo(rail, { xPercent: prev.at * 100 }, { xPercent: stop.at * 100, ...travel }, t).fromTo(
        mark,
        { rotation: turnAt(prev.at) },
        { rotation: turnAt(stop.at), ...travel },
        t
      );
      stop.digits.forEach((digit, column) => {
        const from = prev.digits[column];
        if (digit !== from) {
          tl.fromTo(strips[column], { yPercent: -10 * from }, { yPercent: -10 * digit, ...travel }, t);
        }
      });
    }

    tl.fromTo(stop.role, { yPercent: HIDDEN }, { yPercent: 0, duration: 0.2, ease: "power3.out" }, t + SWAP).fromTo(
      stop.facts,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.14, stagger: 0.02, ease: "power2.out" },
      t + SWAP + 0.06
    );

    /* the lens: opens on arriving at study, closes on leaving it */
    const wasPaper = prev?.paper ?? false;
    if (stop.paper && !wasPaper) {
      tl.set(lensAt, { value: stop.at }, t)
        .to(mark, { borderRadius: "50%", duration: 0.1 }, t + 0.12)
        .to(mask.state, { size: compact ? 0.035 : 0.025, duration: 0.06, ease: "back.out(3)" }, t + TRAVEL - 0.05)
        .to(mask.state, { cover: 1, duration: 0.2, ease: "power3.in" }, t + TRAVEL);
    } else if (!stop.paper && wasPaper) {
      // While the lens covers the frame its centre can jump, unseen, to the tick it closes on.
      tl.set(lensAt, { value: stop.at }, t)
        .to(mask.state, { cover: 0, size: 0, duration: 0.22, ease: "power3.out" }, t + 0.06)
        .to(mark, { borderRadius: "0%", duration: 0.1 }, t + 0.16);
    }
  });

  /* close on the last stop, whatever it is: the next section is black */
  if (stops[stops.length - 1].paper) {
    tl.to(mask.state, { cover: 0, size: 0, duration: 0.22, ease: "power3.out" }, settled);
  }
  // Timeline units are screens, so the timeline must span exactly what the CSS height gives it.
  tl.to({}, { duration: total - tl.duration() });

  measure();
  update();

  let disposed = false;
  // The fit is only as good as the font it was measured in.
  document.fonts?.ready.then(() => {
    if (!disposed) measure();
  });

  return () => {
    disposed = true;
    [...roles, title].forEach(clearFit);
    ticks.forEach((tick) => tick.classList.remove("is-active"));
  };
}

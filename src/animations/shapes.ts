import { gsap } from "@/lib/gsap";

/**
 * Geometric clip-path masks: the shared vocabulary of every reveal on the
 * site (hero circle, project masks, contact circle, menu).
 *
 * A mask is a small state object that GSAP tweens directly (centre, resting
 * size, coverage, rotation). `render()` turns it into a pixel clip-path for
 * the element's current box. State is stored as fractions, so a mask stays
 * correct across resizes after `measure()` without rebuilding any timeline.
 */
export type ShapeKind = "circle" | "triangle" | "square" | "diamond" | "hexagon" | "band";

export type ShapeState = {
  /** Centre, as fractions of the element box. */
  x: number;
  y: number;
  /** Resting radius as a fraction of the box's shorter side. */
  size: number;
  /** 0 = resting size, 1 = large enough to cover the whole box at any rotation. */
  cover: number;
  /** Rotation in degrees (ignored by circles). */
  rot: number;
};

/** Side count and base orientation (degrees) of the regular polygons. */
const POLYGONS = {
  triangle: [3, -90],
  square: [4, 45],
  diamond: [4, 0],
  hexagon: [6, 0],
} as const;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const px = (n: number) => `${Math.round(n * 10) / 10}px`;
const polygon = (points: Array<[number, number]>) => `polygon(${points.map(([x, y]) => `${px(x)} ${px(y)}`).join(", ")})`;

export function shapeClip(kind: ShapeKind, s: ShapeState, w: number, h: number) {
  const cx = s.x * w;
  const cy = s.y * h;
  const rest = s.size * Math.min(w, h);
  const cover = gsap.utils.clamp(0, 1, s.cover);
  // Distance from the centre to the farthest corner: anything whose inscribed
  // circle is at least this big covers the box whatever its rotation.
  const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.02;

  if (kind === "circle") {
    return `circle(${px(lerp(rest, far, cover))} at ${px(cx)} ${px(cy)})`;
  }

  if (kind === "band") {
    // A strip across the box: `size` is its half-thickness, rotation tilts it.
    const half = lerp(rest, far, cover);
    const len = far * 1.6;
    const a = (s.rot * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    return polygon([
      [cx - ux * len + uy * half, cy - uy * len - ux * half],
      [cx + ux * len + uy * half, cy + uy * len - ux * half],
      [cx + ux * len - uy * half, cy + uy * len + ux * half],
      [cx - ux * len - uy * half, cy - uy * len + ux * half],
    ]);
  }

  const [sides, base] = POLYGONS[kind];
  const radius = lerp(rest, far / Math.cos(Math.PI / sides), cover);
  const points: Array<[number, number]> = [];
  for (let i = 0; i < sides; i++) {
    const a = ((base + s.rot) * Math.PI) / 180 + (i * 2 * Math.PI) / sides;
    points.push([cx + radius * Math.cos(a), cy + radius * Math.sin(a)]);
  }
  return polygon(points);
}

export type ShapeMask = {
  kind: ShapeKind;
  state: ShapeState;
  /** Writes the current state to the element. Pass as a tween's onUpdate. */
  render: () => void;
  /** Re-reads the element box (call on ScrollTrigger refresh / resize). */
  measure: () => void;
};

/**
 * Creates a mask on `el`. Must be called inside a gsap context (useMotion /
 * matchMedia): the first write goes through gsap.set so reverting the
 * context also removes the clip-path.
 */
export function createShapeMask(el: HTMLElement, kind: ShapeKind, initial: Partial<ShapeState> = {}): ShapeMask {
  const state: ShapeState = { x: 0.5, y: 0.5, size: 0, cover: 0, rot: 0, ...initial };
  let w = el.offsetWidth || window.innerWidth;
  let h = el.offsetHeight || window.innerHeight;

  const render = () => {
    el.style.clipPath = shapeClip(kind, state, w, h);
  };
  const measure = () => {
    w = el.offsetWidth || window.innerWidth;
    h = el.offsetHeight || window.innerHeight;
    render();
  };

  gsap.set(el, { clipPath: shapeClip(kind, state, w, h) });
  return { kind, state, render, measure };
}

/** Reads a unitless custom property (e.g. `--cx: 72`) from an element's computed style. */
export function readVar(el: Element, name: string, fallback: number) {
  const value = parseFloat(getComputedStyle(el).getPropertyValue(name));
  return Number.isFinite(value) ? value : fallback;
}

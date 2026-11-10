import { gsap } from "@/lib/gsap";

export type CursorState = "default" | "link" | "project" | "drag" | "hover" | "text";

/** Height of the caret the dot becomes over a text field. */
const CARET_HEIGHT = 26;

/** Diameter of the solid dot per state. */
const SIZE: Record<CursorState, number> = {
  default: 8,
  link: 0,
  project: 108,
  drag: 96,
  hover: 132,
  text: 2,
};

/** Scale of the trailing ring per state (base diameter in CSS). */
const RING: Record<CursorState, number> = {
  default: 1,
  link: 1.9,
  project: 0,
  drag: 0,
  hover: 0,
  text: 0,
};

const LABEL: Record<CursorState, string> = {
  default: "",
  link: "",
  project: "View",
  drag: "Drag",
  hover: "",
  text: "",
};

const INTERACTIVE = "[data-cursor], a[href], button, [role='button'], summary";

/**
 * Custom cursor: a precise dot plus a ring that trails it (the geometric
 * follower). Positions run through gsap.quickTo (no React state); the state
 * is resolved by delegation from `data-cursor` / `data-cursor-label`:
 *   default  dot + ring
 *   link     the dot hides inside a swelling ring
 *   project  a solid disc with "View" / "Play" / "Private"
 *   drag     a solid disc with "Drag"
 *   hover    a large difference-blend spotlight
 *   text     the dot stretches into a caret (the native I-beam is hidden too)
 */
export function createCursor(root: HTMLElement) {
  const ball = root.querySelector<HTMLElement>("[data-cursor-ball]");
  const ring = root.querySelector<HTMLElement>("[data-cursor-ring]");
  const label = root.querySelector<HTMLElement>("[data-cursor-label]");
  if (!ball || !ring || !label) return () => {};

  const html = document.documentElement;
  html.classList.add("has-cursor");

  gsap.set([ball, ring], { xPercent: -50, yPercent: -50 });
  gsap.set(ball, { width: SIZE.default, height: SIZE.default });
  gsap.set(label, { autoAlpha: 0 });

  const ballX = gsap.quickTo(ball, "x", { duration: 0.18, ease: "power3" });
  const ballY = gsap.quickTo(ball, "y", { duration: 0.18, ease: "power3" });
  const ringX = gsap.quickTo(ring, "x", { duration: 0.6, ease: "power3" });
  const ringY = gsap.quickTo(ring, "y", { duration: 0.6, ease: "power3" });

  let state: CursorState = "default";
  let text = "";
  let visible = false;

  function apply(next: CursorState, nextText: string) {
    if (next === state && nextText === text) return;
    state = next;
    text = nextText;
    root.dataset.state = next;
    root.dataset.glyph = String(nextText.length > 0 && nextText.length <= 2);
    let size = SIZE[next];
    if (nextText) {
      label!.textContent = nextText;
      // Grow the disc when a custom label is longer than the default size allows.
      size = Math.max(size, Math.ceil(label!.scrollWidth) + 34);
    }
    const height = next === "text" ? CARET_HEIGHT : size;
    gsap.to(ball, { width: size, height, duration: 0.5, ease: "power3.out", overwrite: "auto" });
    gsap.to(ring, { scale: RING[next], duration: 0.6, ease: "power3.out", overwrite: "auto" });
    gsap.to(label, { autoAlpha: nextText ? 1 : 0, duration: 0.25, overwrite: "auto" });
  }

  function resolve(target: EventTarget | null) {
    const el = target instanceof Element ? target.closest<HTMLElement>(INTERACTIVE) : null;
    if (!el) {
      apply("default", "");
      return;
    }
    const kind = (el.dataset.cursor as CursorState | undefined) ?? "link";
    apply(kind, el.dataset.cursorLabel ?? LABEL[kind]);
  }

  function show() {
    if (visible) return;
    visible = true;
    gsap.to(root, { autoAlpha: 1, duration: 0.3, overwrite: "auto" });
  }

  function hide() {
    if (!visible) return;
    visible = false;
    gsap.to(root, { autoAlpha: 0, duration: 0.3, overwrite: "auto" });
  }

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (!visible) {
      ballX(e.clientX, e.clientX);
      ballY(e.clientY, e.clientY);
      ringX(e.clientX, e.clientX);
      ringY(e.clientY, e.clientY);
      show();
    } else {
      ballX(e.clientX);
      ballY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
    }
  };
  const onOver = (e: PointerEvent) => {
    if (e.pointerType === "mouse") resolve(e.target);
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    gsap.to(ball, { scale: 0.82, duration: 0.2, ease: "power3.out" });
    gsap.to(ring, { scale: RING[state] * 0.8, duration: 0.2, ease: "power3.out" });
  };
  const onUp = () => {
    gsap.to(ball, { scale: 1, duration: 0.45, ease: "power3.out" });
    gsap.to(ring, { scale: RING[state], duration: 0.45, ease: "power3.out" });
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerover", onOver, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  html.addEventListener("mouseleave", hide);
  window.addEventListener("blur", hide);

  return () => {
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerover", onOver);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    html.removeEventListener("mouseleave", hide);
    window.removeEventListener("blur", hide);
    html.classList.remove("has-cursor");
    gsap.killTweensOf([root, ball, ring, label]);
  };
}

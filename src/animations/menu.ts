import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { createShapeMask, type ShapeMask } from "./shapes";

/**
 * Full-screen menu transition.
 *   open   a circle grows out of the toggle until the menu is the screen;
 *          items rise and rotate into place while their width axis expands
 *          (condensed → regular); the geometry turns in behind them
 *   close  items leave upward and the circle shrinks back into the toggle
 * With reduced motion the menu simply appears and disappears.
 */
export function createMenuMotion(menu: HTMLElement) {
  const items = $$(menu, "[data-menu-line]");
  const words = $$(menu, "[data-menu-word]");
  const geo = $$(menu, "[data-menu-geo]");
  const foot = $$(menu, "[data-menu-foot]");
  const mask: ShapeMask = createShapeMask(menu, "circle", { x: 0.95, y: 0.04, size: 0 });
  let tl: gsap.core.Timeline | null = null;

  const aim = (toggle: HTMLElement | null) => {
    const r = toggle?.getBoundingClientRect();
    if (r) {
      mask.state.x = (r.left + r.width / 2) / window.innerWidth;
      mask.state.y = (r.top + r.height / 2) / window.innerHeight;
    }
    mask.measure();
  };

  function open(toggle: HTMLElement | null, reduced: boolean) {
    tl?.kill();
    menu.classList.remove("is-open");
    aim(toggle);
    gsap.set(menu, { visibility: "visible" });
    if (reduced) {
      mask.state.cover = 1;
      mask.render();
      menu.classList.add("is-open");
      return;
    }
    tl = gsap
      .timeline({ onComplete: () => {
        // Hand the width axis back to CSS so hover can stretch the items.
        gsap.set(words, { clearProps: "--wdth" });
        menu.classList.add("is-open");
      } })
      .to(mask.state, { cover: 1, duration: 0.95, ease: "expo.inOut", onUpdate: mask.render }, 0)
      .fromTo(items, { yPercent: 115, rotation: 6 }, { yPercent: 0, rotation: 0, duration: 1.1, ease: "power4.out", stagger: 0.06 }, 0.3)
      .fromTo(words, { "--wdth": 62 }, { "--wdth": 100, duration: 1.4, ease: "expo.out", stagger: 0.06 }, 0.3)
      .fromTo(geo, { scale: 0.3, rotation: -120, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 1.5, ease: "expo.out", stagger: 0.08 }, 0.2)
      .fromTo(foot, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "power3.out", stagger: 0.04 }, 0.55);
  }

  function close(toggle: HTMLElement | null, reduced: boolean) {
    tl?.kill();
    menu.classList.remove("is-open");
    const hide = () => {
      gsap.set(menu, { visibility: "hidden" });
      mask.state.cover = 0;
      mask.render();
    };
    if (reduced) {
      hide();
      return;
    }
    aim(toggle);
    tl = gsap
      .timeline({ onComplete: hide })
      .to(items, { yPercent: -115, duration: 0.45, ease: "power3.in", stagger: 0.03 }, 0)
      .to(foot, { yPercent: -110, duration: 0.4, ease: "power3.in" }, 0)
      .to(geo, { scale: 0.6, rotation: 60, opacity: 0, duration: 0.6, ease: "power3.in" }, 0)
      .to(mask.state, { cover: 0, duration: 0.8, ease: "expo.inOut", onUpdate: mask.render }, 0.15);
  }

  return {
    open,
    close,
    kill: () => {
      tl?.kill();
      gsap.set(menu, { clearProps: "clipPath,visibility" });
    },
  };
}

"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/data/site";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { createPreloader, emitIntro } from "@/animations/transitions";

const SESSION_KEY = "br:intro-seen";

/**
 * The opening frame: near-empty black, a hairline and a counter. Only shown
 * when the boot script marked the document `is-loading` (JS on, motion
 * allowed); otherwise the intro fires immediately and nobody waits.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    if (!el || !html.classList.contains("is-loading")) {
      emitIntro(true);
      return;
    }

    let fast = false;
    try {
      fast = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      // storage unavailable (private mode): always play the full intro
    }

    let preloader: ReturnType<typeof createPreloader> | undefined;
    const ctx = gsap.context(() => {
      preloader = createPreloader(el, {
        fast,
        onReveal: () => emitIntro(false),
        onComplete: () => {
          html.classList.remove("is-loading");
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            // ignore
          }
        },
      });
    }, el);

    return () => {
      preloader?.cancel();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} className="preloader" aria-hidden="true">
      <div className="preloader__inner" data-pl-inner>
        <p className="preloader__row t-label">
          <span className="mask-inline">
            <span data-pl-meta>{site.name}</span>
          </span>
          <span className="mask-inline">
            <span data-pl-meta>Portfolio ©{site.year}</span>
          </span>
        </p>
        <span className="preloader__line" data-pl-line />
        <p className="preloader__row t-label">
          <span className="mask-inline">
            <span data-pl-meta>Loading</span>
          </span>
          <span className="mask-inline">
            <span className="tabular" data-pl-meta>
              <span data-pl-count>000</span>
            </span>
          </span>
        </p>
      </div>
    </div>
  );
}

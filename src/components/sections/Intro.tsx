"use client";

import { useRef } from "react";
import { $$ } from "@/lib/dom";
import { site } from "@/data/site";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { fadeIn, riseIn, scrubWords } from "@/animations/textReveal";
import { createPush } from "@/animations/scenes";
import { Words } from "../Lines";

const setupIntro: MotionSetup = (el, c) => {
  if (!c.motion) return fadeIn($$(el, "[data-rise], [data-lead]"));
  const lead = el.querySelector<HTMLElement>("[data-lead]");
  if (lead) scrubWords($$(lead, "[data-word]"), lead, { from: 0.12, start: "top 82%", end: "bottom 50%" });
  riseIn($$(el, "[data-rise]"), el);
  const scene = el.querySelector<HTMLElement>("[data-push-scene]");
  if (scene) createPush(scene);
};

/**
 * Manifesto, continued from the opening circle. Calm on purpose: one
 * paragraph that brightens as it is read. It ends with the transition into
 * the work: a hairline between three words opens into a black rectangle that
 * pushes the type out of the frame and becomes the next section.
 */
export default function Intro() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, setupIntro);

  return (
    <section ref={root} id="intro" tabIndex={-1} data-theme="light" className="manifesto" aria-labelledby="intro-title">
      <div className="grid-12 manifesto__body">
        <p className="manifesto__label t-label col-span-full lg:col-span-3" data-rise>
          (Approach)
        </p>
        <p className="manifesto__lead col-span-full lg:col-start-4 lg:col-span-9" data-lead>
          <Words text={site.positioning} />
        </p>
        <p className="manifesto__note t-label t-muted col-span-full lg:col-start-4 lg:col-span-4" data-rise>
          {site.discipline} — {site.location}
        </p>
      </div>

      <div className="manifesto__push" data-push-scene aria-hidden="true">
        <div className="manifesto__stage" data-push-stage>
          <div className="manifesto__group manifesto__group--up" data-push="up">
            <span className="manifesto__word manifesto__word--a" data-push-word>
              Frontend
            </span>
            <span className="manifesto__word manifesto__word--b" data-push-word>
              UI/UX
            </span>
          </div>
          <span className="manifesto__bar" data-bar />
          <div className="manifesto__group manifesto__group--down" data-push="down">
            <span className="manifesto__word manifesto__word--c" data-push-word>
              Motion
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { site } from "@/data/site";
import { timeline } from "@/data/experience";
import { skills } from "@/data/skills";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { fadeIn, revealMasks, riseIn } from "@/animations/textReveal";
import { createRearrange } from "@/animations/scenes";
import { Line } from "../Lines";
import LocalTime from "../LocalTime";

const setupAbout: MotionSetup = (el, c) => {
  if (!c.motion) return fadeIn($$(el, "[data-rise], [data-about-title], [data-about-text]"));
  revealMasks($$(el, "[data-about-title] [data-mask]"), { start: "top 85%", stagger: 0.14, duration: 1.4 });
  riseIn($$(el, "[data-rise]"), el);

  // The two giant words cross each other while the section passes.
  const scrub = { trigger: el, start: "top bottom", end: "center top", scrub: 0.7 };
  const vw = (n: number) => () => window.innerWidth * n;
  gsap.fromTo("[data-about-word='a']", { x: vw(-0.06) }, { x: vw(c.mobile ? 0.06 : 0.12), ease: "none", scrollTrigger: scrub });
  gsap.fromTo("[data-about-word='b']", { x: vw(c.mobile ? 0.1 : 0.16) }, { x: vw(-0.04), ease: "none", scrollTrigger: scrub });
  gsap.fromTo(
    "[data-about-ring]",
    { rotation: -40, scale: 0.6 },
    { rotation: 200, scale: 1.12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.7 } }
  );

  const text = el.querySelector<HTMLElement>("[data-about-text]");
  if (text) createRearrange(text, { amount: c.mobile ? 0.06 : 0.12 });
};

const current = timeline.find((entry) => entry.current);
const stack = skills.flatMap((group) => group.items).slice(0, 6);

/**
 * About: giant typography first (ABOUT filled, BIDIT outlined, sliding
 * across each other in front of a turning ring), then one oversized
 * paragraph that typesets itself as you scroll. Calm on purpose, after the
 * reel.
 */
export default function About() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, setupAbout);

  return (
    <section ref={root} id="about" tabIndex={-1} className="about" aria-labelledby="about-title">
      <div className="grid-12 about__head">
        <p className="t-label col-span-2 lg:col-span-3" data-rise>
          (03) — About
        </p>
        <p className="t-label col-span-2 md:col-start-5 lg:col-start-10 lg:col-span-3 text-right" data-rise>
          {site.discipline}
        </p>
      </div>

      <div className="about__display">
        <span className="about__ring" data-about-ring aria-hidden="true">
          <span className="about__ring-mark" />
        </span>
        <h2 id="about-title" className="about__title" data-about-title>
          <span className="about__word about__word--a" data-about-word="a">
            <Line>About</Line>
          </span>
          <span className="sr-only"> </span>
          <span className="about__word about__word--b" data-about-word="b">
            <Line innerClassName="t-stroke">Bidit</Line>
          </span>
        </h2>
      </div>

      <div className="grid-12 about__body">
        <p className="about__text col-span-full" data-about-text>
          I’m Bidit Raj, a frontend and creative developer focused on building interfaces that combine strong
          engineering with thoughtful visual design and motion.
        </p>

        <dl className="about__facts t-label col-span-full md:col-start-3 md:col-span-4 lg:col-start-7 lg:col-span-6">
          {current ? (
            <div data-rise>
              <dt className="t-muted">Currently</dt>
              <dd>
                {current.role}, {current.org}
              </dd>
            </div>
          ) : null}
          <div data-rise>
            <dt className="t-muted">Focus</dt>
            <dd>Frontend, UI/UX, Motion</dd>
          </div>
          <div data-rise>
            <dt className="t-muted">Tools</dt>
            <dd>{stack.join(", ")}</dd>
          </div>
          <div data-rise>
            <dt className="t-muted">Based in</dt>
            <dd>
              {site.location} — <LocalTime />
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

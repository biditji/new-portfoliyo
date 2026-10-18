"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { timeline } from "@/data/experience";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { fadeIn, riseIn } from "@/animations/textReveal";

const setupExperience: MotionSetup = (el, c) => {
  if (!c.motion) return fadeIn($$(el, "[data-rise], [data-xp-item]"));
  riseIn($$(el, "[data-rise]"), el);

  // The vertical title fills with solid ink as the list is read: a progress
  // bar made of typography (clip-path on the solid copy).
  const fill = el.querySelector("[data-xp-fill]");
  const list = el.querySelector("[data-xp-list]");
  if (fill && list) {
    gsap.fromTo(
      fill,
      { clipPath: "inset(0% 0% 100% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: list, start: "top 70%", end: "bottom 60%", scrub: 0.4 } }
    );
  }

  $$(el, "[data-xp-item]").forEach((item) => {
    const year = item.querySelector("[data-xp-year]");
    const rule = item.querySelector("[data-xp-rule]");
    const body = item.querySelector("[data-xp-body]");
    // Years swing up from vertical (-90°) to rest: rotation used as tension.
    if (year) {
      gsap.fromTo(
        year,
        { rotation: c.mobile ? -30 : -90, yPercent: 20, opacity: 0 },
        {
          rotation: 0,
          yPercent: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: { trigger: item, start: "top 96%", end: "top 58%", scrub: 0.5 },
        }
      );
    }
    const enter = gsap.timeline({ scrollTrigger: { trigger: item, start: "top 85%", once: true } });
    if (rule) enter.from(rule, { scaleX: 0, transformOrigin: "left center", duration: 1.4, ease: "expo.out" }, 0);
    if (body) enter.from(body.children, { y: 26, autoAlpha: 0, duration: 0.9, ease: "power3.out", stagger: 0.05 }, 0.1);
  });
};

/**
 * Experience: a vertical, sticky title on the left (outlined, filling with
 * ink as you scroll) and the timeline as an index of giant years.
 */
export default function Experience() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, setupExperience);

  const first = timeline[timeline.length - 1]?.year;
  const last = timeline[0]?.year;

  return (
    <section ref={root} id="experience" tabIndex={-1} className="xp" aria-labelledby="experience-title">
      <div className="xp__grid">
        <div className="xp__aside">
          <h2 id="experience-title" className="xp__vert">
            <span className="xp__vert-text t-stroke">Experience</span>
            <span className="xp__vert-text xp__vert-fill" data-xp-fill aria-hidden="true">
              Experience
            </span>
          </h2>
        </div>

        <div className="xp__main">
          <header className="xp__head t-label">
            <p data-rise>(04) — Experience</p>
            <p className="t-muted tabular" data-rise>
              {first} — {last}
            </p>
          </header>

          <ol className="xp__list" data-xp-list>
            {timeline.map((entry, i) => (
              <li key={`${entry.org}-${entry.year}`} className="xp__item" data-xp-item>
                <span className="xp__rule" data-xp-rule aria-hidden="true" />
                <p className="xp__year tabular">
                  <span className="xp__year-in" data-xp-year>
                    {entry.year}
                  </span>
                </p>
                <div className="xp__body" data-xp-body>
                  <p className="xp__kind t-label">
                    <span className="tabular">{String(i + 1).padStart(2, "0")}</span>
                    <span className="t-muted">{entry.kind}</span>
                  </p>
                  <h3 className="xp__role">{entry.role}</h3>
                  <p className="xp__org">{entry.org}</p>
                  <p className="xp__meta t-label t-muted">
                    {entry.period ? `${entry.place} — ${entry.period}` : entry.place}
                  </p>
                  {entry.summary ? <p className="xp__summary t-small t-muted">{entry.summary}</p> : null}
                  {entry.current ? (
                    <p className="xp__now t-label">
                      <span className="status-dot" aria-hidden="true" />
                      Current
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

"use client";

import { Fragment, useRef } from "react";
import { $$ } from "@/lib/dom";
import { skills } from "@/data/skills";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { fadeIn, riseIn } from "@/animations/textReveal";
import { createKinetic } from "@/animations/scenes";

/** Every group gets its own geometric separator: the site's shape vocabulary. */
const GLYPHS = ["circle", "square", "triangle", "ring"] as const;

const setupSkills: MotionSetup = (el, c) => {
  if (!c.motion) return fadeIn($$(el, "[data-rise], .skills__row"));
  riseIn($$(el, "[data-rise]"), el);
  const field = el.querySelector<HTMLElement>("[data-skills-field]");
  if (field) createKinetic(field, { compact: c.mobile });
};

function Words({ items, glyph }: { items: string[]; glyph: (typeof GLYPHS)[number] }) {
  return (
    <>
      {items.map((item) => (
        <Fragment key={item}>
          <span className="skills__word">{item}</span>
          <span className={`glyph glyph--${glyph}`} aria-hidden="true" />
        </Fragment>
      ))}
    </>
  );
}

/**
 * Skills as kinetic typography: no bars, no cards. Each group is a band of
 * oversized words that slides across the frame (alternating directions,
 * slightly rotated so the bands cross), and a difference-blended disc moves
 * through the field inverting whatever passes under it.
 */
export default function Skills() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, setupSkills);

  return (
    <section ref={root} id="skills" tabIndex={-1} className="skills" aria-labelledby="skills-title">
      <header className="grid-12 skills__head">
        <h2 id="skills-title" className="t-label col-span-2 lg:col-span-3" data-rise>
          (05) — Skills &amp; tools
        </h2>
        <p className="t-small t-muted col-span-full md:col-span-3 lg:col-start-9 lg:col-span-4" data-rise>
          The stack I reach for to take an idea from interface to motion to production.
        </p>
      </header>

      <div className="skills__field" data-skills-field>
        <ul className="skills__rows">
          {skills.map((group, gi) => {
            const glyph = GLYPHS[gi % GLYPHS.length];
            return (
              <li key={group.label} className={`skills__row skills__row--${gi}`}>
                <h3 className="skills__label t-label">
                  <span className="tabular">({String(gi + 1).padStart(2, "0")})</span> {group.label}
                </h3>
                <div className="skills__track" data-skill-track>
                  <ul className="skills__items" aria-label={group.label}>
                    {group.items.map((item) => (
                      <li key={item} className="skills__item">
                        <span className="skills__word">{item}</span>
                        <span className={`glyph glyph--${glyph}`} aria-hidden="true" />
                      </li>
                    ))}
                  </ul>
                  {/* Visual repeat so the band never runs out while it slides. */}
                  <span className="skills__items" aria-hidden="true">
                    <Words items={group.items} glyph={glyph} />
                    <Words items={group.items} glyph={glyph} />
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
        <span className="skills__lens" data-skills-lens aria-hidden="true" />
      </div>
    </section>
  );
}

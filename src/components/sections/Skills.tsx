"use client";

import { Fragment, useRef, type CSSProperties } from "react";
import { $$ } from "@/lib/dom";
import { skills } from "@/data/skills";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { fadeIn, riseIn } from "@/animations/textReveal";
import { createStack } from "@/animations/scenes";

/** Every group gets its own geometric separator: the site's shape vocabulary. */
const GLYPHS = ["circle", "square", "triangle", "ring"] as const;

/** Tools on one line of the landscape index; longer groups continue on the next line. */
const PER_LINE = 3;

const pad = (n: number) => String(n).padStart(2, "0");
const toLines = (items: string[]) =>
  Array.from({ length: Math.ceil(items.length / PER_LINE) }, (_, i) => items.slice(i * PER_LINE, (i + 1) * PER_LINE));
const toolCount = skills.reduce((sum, group) => sum + group.items.length, 0);
const lineCount = skills.reduce((sum, group) => sum + toLines(group.items).length, 0);

const setupSkills: MotionSetup = (el, c) => {
  if (!c.motion) return fadeIn($$(el, "[data-rise], [data-skills-fade]"));
  riseIn($$(el, "[data-rise]"), el);
  createStack(el, { compact: c.mobile });
  // Navigation lands on the finished index, not on the frame before it opens.
  el.dataset.scrollAnchor = "end";
  return () => {
    delete el.dataset.scrollAnchor;
  };
};

/**
 * Skills: the manifesto's push at full length. A hairline sits between the two
 * title words; each group of tools opens out of it in turn, inside a paper
 * window that inverts its type, and pushes the title out of the frame. The
 * window closes on the last group and leaves the whole stack as one justified
 * index, so everything can be read at a glance.
 */
export default function Skills() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, setupSkills);

  return (
    <section
      ref={root}
      id="skills"
      tabIndex={-1}
      className="skills"
      aria-labelledby="skills-title"
      style={{ "--count": skills.length, "--tools": toolCount, "--lines": lineCount } as CSSProperties}
    >
      <div className="skills__stage" data-skills-stage>
        <div className="skills__hud t-label">
          <p data-rise>(05) — Skills &amp; tools</p>
          <span className="skills__progress" aria-hidden="true" data-rise>
            <span data-skills-progress />
          </span>
          <p className="skills__step tabular" aria-hidden="true" data-rise>
            (<span data-skills-step>00</span>/{pad(skills.length)})
          </p>
        </div>

        <div className="skills__frame" data-skills-frame>
          <h2 id="skills-title" className="skills__title" data-skills-fade>
            <span className="skills__title-a" data-skills-push="up">
              Skills &amp;
            </span>{" "}
            <span className="skills__title-b" data-skills-push="down">
              Tools
              <sup className="skills__total t-label tabular" aria-hidden="true" data-skills-total>
                ({pad(toolCount)})
              </sup>
            </span>
          </h2>
          <p className="skills__intro t-small t-muted" data-skills-push="up" data-skills-fade data-skills-intro>
            The stack I reach for to take an idea from interface to motion to production.
          </p>

          <ol className="skills__rows">
            {skills.map((group, gi) => {
              const glyph = GLYPHS[gi % GLYPHS.length];
              return (
                <li key={group.label} className="skills__row" data-skill-row data-skills-fade>
                  <div className="skills__row-head t-label">
                    <h3>
                      <span className="tabular">({pad(gi + 1)})</span> {group.label}
                    </h3>
                    <p className="t-muted tabular" aria-hidden="true">
                      ({pad(group.items.length)})
                    </p>
                  </div>
                  {/* Roles, not ul/li: a list element cannot hold the wrappers that keep each line on one line. */}
                  <div className="skills__tools" role="list" aria-label={group.label}>
                    {toLines(group.items).map((line) => (
                      <div key={line[0]} className="skills__line">
                        {line.map((item) => (
                          <Fragment key={item}>
                            <span className="skills__tool" role="listitem" data-skill-tool>
                              <span className="skills__word" data-cursor="hover">
                                {item}
                              </span>
                            </span>
                            <span className={`skills__glyph glyph glyph--${glyph}`} aria-hidden="true" data-skill-glyph />
                          </Fragment>
                        ))}
                      </div>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>

          <span className="skills__bar" data-skills-bar aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

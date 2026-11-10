"use client";

import { useRef, type CSSProperties } from "react";
import { $$ } from "@/lib/dom";
import { timeline } from "@/data/experience";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { fadeIn, riseIn } from "@/animations/textReveal";
import { createDial } from "@/animations/experience";

const DIGITS = Array.from("0123456789");

const pad = (n: number) => String(n).padStart(2, "0");

/* The axis is a real calendar: one tick per year, entries or not, so gaps read as gaps. */
const entryYears = timeline.map((entry) => Number(entry.year));
const firstYear = Math.min(...entryYears);
const lastYear = Math.max(...entryYears);
const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
const positionOf = (year: number) => (year - firstYear) / (lastYear - firstYear || 1);

const setupExperience: MotionSetup = (el, c) => {
  if (!c.motion) return fadeIn($$(el, "[data-rise], [data-xp-fade]"));
  riseIn($$(el, "[data-rise]"), el);
  return createDial(el, { compact: c.mobile });
};

/**
 * Experience: the calendar as a hairline, with the year above it and the role
 * below it. Scroll runs the clock back, stop by stop. Work is printed in ink and
 * study on paper: a circle opens from the line and inverts the frame, or, without
 * motion, those entries simply sit on paper in the list.
 */
export default function Experience() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, setupExperience);

  return (
    <section
      ref={root}
      id="experience"
      tabIndex={-1}
      className="xp"
      aria-labelledby="experience-title"
      style={{ "--count": timeline.length } as CSSProperties}
    >
      <div className="xp__stage" data-xp-stage>
        <div className="xp__hud t-label">
          <p data-rise>(04) — Experience</p>
          <p className="xp__range t-muted tabular" data-rise>
            {firstYear} — {lastYear}
          </p>
          <p className="xp__step tabular" aria-hidden="true" data-rise>
            (<span data-xp-step>00</span>/{pad(timeline.length)})
          </p>
        </div>

        <div className="xp__frame">
          {/* The list carries each year as text; the rolling numerals are only its picture. */}
          <div className="xp__dial tabular" aria-hidden="true">
            {Array.from(String(lastYear), (_, column) => (
              <span key={column} className="xp__digit">
                <span className="xp__digit-in" data-xp-digit>
                  <span className="xp__strip" data-xp-strip>
                    {DIGITS.map((digit) => (
                      <span key={digit}>{digit}</span>
                    ))}
                  </span>
                </span>
              </span>
            ))}
          </div>

          <h2 id="experience-title" className="xp__title" data-xp-fade>
            <span className="xp__mask line-mask">
              <span className="xp__line line-inner" data-xp-title>
                Experience
              </span>
            </span>
          </h2>
          <div className="xp__facts xp__facts--intro">
            <p className="xp__intro t-small t-muted" data-xp-intro data-xp-fade>
              Newest first. Work in ink, study on paper.
            </p>
          </div>

          <div className="xp__axis" data-xp-axis aria-hidden="true">
            <span className="xp__axis-line" data-xp-axis-line />
            <span className="xp__rail" data-xp-rail>
              <span className="xp__mark" data-xp-mark />
            </span>
            {years.map((year) => (
              <span
                key={year}
                className={`xp__tick${entryYears.includes(year) ? " xp__tick--stop" : ""}`}
                style={{ "--at": positionOf(year) } as CSSProperties}
                data-xp-tick={year}
              >
                <span className="xp__tick-label t-label tabular">{year}</span>
              </span>
            ))}
          </div>

          <ol className="xp__list">
            {timeline.map((entry, i) => (
              <li
                key={`${entry.org}-${entry.year}`}
                className={`xp__item xp__item--${entry.kind.toLowerCase()}`}
                data-xp-item
                data-xp-fade
                data-xp-kind={entry.kind}
                data-xp-year={entry.year}
                data-xp-at={positionOf(Number(entry.year))}
              >
                <p className="xp__year tabular">{entry.year}</p>
                <h3 className="xp__role">
                  <span className="xp__mask line-mask">
                    <span className="xp__line line-inner" data-xp-role>
                      {entry.role}
                    </span>
                  </span>
                </h3>
                <div className="xp__facts">
                  <div className="xp__kind t-label" data-xp-fact>
                    <p>
                      <span className="tabular">({pad(i + 1)})</span>
                      <span
                        className={`xp__glyph glyph${entry.kind === "Education" ? " glyph--ring" : ""}`}
                        aria-hidden="true"
                      />
                      {entry.kind}
                    </p>
                    {entry.current ? (
                      <p>
                        <span className="status-dot" aria-hidden="true" />
                        Current
                      </p>
                    ) : null}
                  </div>
                  <div className="xp__who" data-xp-fact>
                    <p className="xp__org">{entry.org}</p>
                    <p className="xp__meta t-label t-muted">
                      <span>{entry.place}</span>
                      {entry.period ? <span className="tabular">{entry.period}</span> : null}
                    </p>
                  </div>
                  {entry.summary ? (
                    <p className="xp__summary t-small t-muted" data-xp-fact>
                      {entry.summary}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>

        <span className="xp__lens" data-xp-lens aria-hidden="true" />
      </div>
    </section>
  );
}

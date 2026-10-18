"use client";

import { useRef, type ReactNode } from "react";
import { site } from "@/data/site";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { createOpening } from "@/animations/hero";
import { onIntro } from "@/animations/transitions";
import LocalTime from "../LocalTime";
import ScrollLink from "../ScrollLink";

/** Small metadata that rises out of its own mask during the intro. */
function Meta({ children }: { children: ReactNode }) {
  return (
    <span className="mask-inline">
      <span data-hero-meta>{children}</span>
    </span>
  );
}

/**
 * A giant word split into letters at render time, so the intro can scale
 * each one without layout shift or hydration work. The outer span belongs to
 * the scroll timeline, the inner span to the intro.
 */
function GiantWord({ name, text }: { name: string; text: string }) {
  return (
    <span className={`hero__word hero__word--${name}`} data-hero-word={name}>
      <span className="hero__word-in" data-hero-word-in>
        {Array.from(text).map((char, i) => (
          <span key={i} className="hero__char" data-hero-char>
            {char}
          </span>
        ))}
      </span>
    </span>
  );
}

const setupOpening: MotionSetup = (el, c) => {
  if (!c.motion) return;
  const { intro } = createOpening(el, { compact: c.mobile });
  return onIntro((immediate) => {
    if (immediate) intro.progress(1);
    else intro.play();
  });
};

/**
 * Opening scene. With motion, a sticky stage holds two layers:
 *   1. the hero (difference blended, so it inverts over the circle)
 *   2. the first frame of the manifesto, clipped by an expanding circle
 * Without motion the same markup reads as a hero followed by the statement.
 */
export default function Hero() {
  const root = useRef<HTMLDivElement>(null);
  useMotion(root, setupOpening);

  return (
    <div ref={root} id="opening" className="opening" data-scroll-anchor="end" tabIndex={-1}>
      <div className="opening__stage" data-stage>
        <section id="top" tabIndex={-1} className="hero" aria-label="Introduction">
          <div className="hero__geo" data-geo aria-hidden="true">
            <span className="hero__line hero__line--x" data-geo-line>
              <span data-geo-draw="x" />
            </span>
            <span className="hero__line hero__line--y" data-geo-line>
              <span data-geo-draw="y" />
            </span>
            <span className="hero__ring" data-geo-ring>
              <span className="hero__ring-in" data-geo-ring-in>
                <span className="hero__ring-mark" />
              </span>
            </span>
          </div>

          <ul className="hero__meta t-label" data-hero-group>
            <li>
              <Meta>
                <span className="t-muted">(Based in)</span> {site.location}
              </Meta>
            </li>
            <li className="hero__meta-mid">
              <Meta>{site.discipline}</Meta>
            </li>
            <li className="hero__meta-end">
              <Meta>
                <span className="t-muted">Portfolio</span> ©{site.year}
              </Meta>
            </li>
          </ul>

          <p className="hero__type">
            <span className="sr-only">I build digital experiences.</span>
            <span className="hero__type-inner" aria-hidden="true">
              <GiantWord name="build" text="Build" />
              <GiantWord name="digital" text="Digital" />
              <GiantWord name="experiences" text="Experiences" />
            </span>
          </p>

          <div className="hero__foot" data-hero-group>
            <h1 className="hero__id t-label">
              <Meta>{site.name}</Meta>
              <span className="sr-only">, </span>
              <Meta>
                <span className="t-muted">{site.roles.join(" / ")}</span>
              </Meta>
            </h1>
            <ScrollLink href="#opening" className="hero__cue t-label">
              <Meta>Scroll</Meta>
              <span className="hero__arrow" aria-hidden="true">
                <span>↓</span>
              </span>
            </ScrollLink>
            <p className="hero__status t-label">
              <Meta>
                <span className="status-dot" aria-hidden="true" />
                Available for work
              </Meta>
              <Meta>
                <LocalTime />
              </Meta>
            </p>
          </div>
        </section>

        <div className="opening__reveal" data-theme="light" data-reveal>
          <div className="opening__reveal-top t-label">
            <span className="mask-inline">
              <span data-reveal-meta>(01) — Manifesto</span>
            </span>
            <span className="mask-inline">
              <span data-reveal-meta>Approach ↓</span>
            </span>
          </div>
          <h2 id="intro-title" className="opening__statement">
            <span className="line-mask opening__statement-a">
              <span className="line-inner" data-statement-line>
                I don’t just
              </span>
            </span>{" "}
            <span className="line-mask opening__statement-b">
              <span className="line-inner" data-statement-line>
                build
              </span>
            </span>{" "}
            <span className="line-mask opening__statement-c">
              <span className="line-inner" data-statement-line>
                websites.
              </span>
            </span>
          </h2>
        </div>
      </div>
    </div>
  );
}

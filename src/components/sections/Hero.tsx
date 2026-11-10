"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { site } from "@/data/site";
import { projects, type Project } from "@/data/projects";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { createOpening } from "@/animations/hero";
import { onIntro } from "@/animations/transitions";
import LocalTime from "../LocalTime";
import Magnetic from "../Magnetic";
import { MediaStill } from "../ProjectMedia";
import RollText from "../RollText";
import ScrollLink from "../ScrollLink";

const first = projects[0];
const count = String(projects.length).padStart(2, "0");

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
    <span className={`hero__word hero__word--${name}`} data-hero-word={name} aria-hidden="true">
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

/**
 * A still framed on its subject for the circle. `sizes` matches the reel's on
 * purpose: both ask for the same file, so the reel finds it already cached.
 */
function LensStill({ project }: { project: Project }) {
  const { x, y, zoom } = project.focus;
  return (
    <span className="lens-still" style={{ "--fx": x, "--fy": y, "--zoom": zoom } as CSSProperties}>
      <MediaStill project={project} sizes="100vw" />
    </span>
  );
}

const setupOpening: MotionSetup = (el, c) => {
  if (!c.motion) return;
  const { intro, dispose } = createOpening(el, { compact: c.mobile, pointer: c.fine });
  const unsubscribe = onIntro((immediate) => {
    if (immediate) intro.progress(1);
    else intro.play();
  });
  return () => {
    unsubscribe();
    dispose();
  };
};

/**
 * Opening scene. With motion, a sticky stage holds two layers:
 *   1. the hero (difference blended, so it inverts over the circle)
 *   2. the first frame of the manifesto, clipped by an expanding circle, with
 *      the work playing inside the circle until the scroll closes it
 * Without motion the same markup reads as a hero, its circle holding one still,
 * followed by the statement.
 */
export default function Hero() {
  const root = useRef<HTMLDivElement>(null);
  useMotion(root, setupOpening);

  return (
    <div ref={root} id="opening" className="opening" data-scroll-anchor="end" tabIndex={-1}>
      <div className="opening__stage" data-stage>
        <section id="top" tabIndex={-1} className="hero" aria-label="Introduction">
          <ul className="hero__meta t-label" data-hero-group>
            <li>
              <Meta>
                <span className="t-muted">(Based in)</span> {site.location} — <LocalTime />
              </Meta>
            </li>
            <li className="hero__meta-end">
              <Meta>
                <span className="t-muted">Portfolio</span> ©{site.year}
              </Meta>
            </li>
          </ul>

          <div className="hero__type">
            <div className="hero__poster">
              {/* The slot that places the circle: motion measures this box, the geometry lives inside it. */}
              <div className="hero__port" data-port aria-hidden="true">
                <div className="hero__geo" data-geo>
                  <span className="hero__line hero__line--x" data-geo-line>
                    <span data-geo-draw="x" />
                  </span>
                  <span className="hero__line hero__line--y" data-geo-line>
                    <span data-geo-draw="y" />
                  </span>
                  <span className="hero__ring" data-geo-ring>
                    <span
                      className="hero__ring-in"
                      data-geo-ring-in
                      style={{ "--n": projects.length } as CSSProperties}
                    >
                      {projects.map((project, i) => (
                        <span key={project.slug} className="hero__tick" style={{ "--i": i } as CSSProperties} />
                      ))}
                      <span className="hero__dial" data-port-dial>
                        <span className="hero__ring-mark" />
                      </span>
                    </span>
                  </span>
                </div>
                <span className="hero__still">
                  <LensStill project={first} />
                </span>
              </div>

              <h1 className="hero__id" data-hero-group>
                <Meta>
                  <span className="hero__name">{site.name}</span>
                </Meta>
                <span className="sr-only">, </span>
                <span className="hero__roles t-label t-muted">
                  {site.roles.map((role, i) => (
                    <Meta key={role}>
                      {role}
                      {i < site.roles.length - 1 ? <span className="sr-only"> and </span> : null}
                    </Meta>
                  ))}
                </span>
              </h1>

              <p className="sr-only">I build digital experiences.</p>
              <GiantWord name="build" text="Build" />
              <GiantWord name="digital" text="Digital" />
              <GiantWord name="experiences" text="Experiences" />

              {/* Decorative: it changes every few seconds, and the reel below lists the same work. */}
              <p className="hero__note t-label" data-hero-group aria-hidden="true">
                <Meta>
                  <span className="hero__note-line" data-port-line>
                    <span className="tabular">
                      (<span data-port-index>01</span>/{count})
                    </span>{" "}
                    <span data-port-title>{first.title}</span>
                  </span>
                </Meta>
                <Meta>
                  <span className="hero__note-line t-muted" data-port-line data-port-cat>
                    {first.category}
                  </span>
                </Meta>
              </p>
            </div>
          </div>

          <div className="hero__foot t-label" data-hero-group>
            <Magnetic strength={0.2}>
              <ScrollLink href="#contact" className="hero__cta">
                <span className="status-dot" data-hero-dot aria-hidden="true" />
                <Meta>
                  <RollText>Available for work</RollText>
                </Meta>
              </ScrollLink>
            </Magnetic>
            <ScrollLink href="#opening" className="hero__cue">
              <Meta>Scroll</Meta>
              <span className="hero__arrow" aria-hidden="true">
                <span>↓</span>
              </span>
            </ScrollLink>
            <Magnetic strength={0.2} className="hero__foot-end">
              <ScrollLink href="#work" className="hero__cta">
                <Meta>
                  <RollText>Selected work</RollText> <span className="tabular">({count})</span>
                </Meta>
              </ScrollLink>
            </Magnetic>
          </div>
        </section>

        <div className="opening__reveal" data-theme="light" data-reveal>
          {/* Mouse convenience: the lens opens the work. Keyboard users get the link in the hero's foot. */}
          <div className="opening__lens" data-lens aria-hidden="true">
            <ScrollLink
              href="#work"
              className="opening__frame"
              tabIndex={-1}
              data-lens-frame
              data-cursor="project"
              data-cursor-label="Work"
            >
              {projects.map((project) => (
                <span
                  key={project.slug}
                  className="opening__shot"
                  data-shot
                  data-title={project.title}
                  data-cat={project.category}
                >
                  <LensStill project={project} />
                </span>
              ))}
            </ScrollLink>
          </div>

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

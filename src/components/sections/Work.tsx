"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { $$ } from "@/lib/dom";
import { MQ, saveDataEnabled } from "@/lib/media";
import { site } from "@/data/site";
import { projects, type Project } from "@/data/projects";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { compositionFor, createReel } from "@/animations/projects";
import { fadeIn, revealMasks, riseIn } from "@/animations/textReveal";
import { MediaStill, MediaVideo } from "../ProjectMedia";
import { Line } from "../Lines";

const count = String(projects.length).padStart(2, "0");

const setupWork: MotionSetup = (el, c) => {
  if (!c.motion) return fadeIn($$(el, "[data-rise], [data-project]"));
  const head = el.querySelector<HTMLElement>("[data-work-head]");
  if (head) {
    revealMasks($$(head, "[data-mask]"));
    riseIn($$(head, "[data-rise]"), head);
    // The two heading words drift apart as the reel approaches; the count turns.
    const scrub = { trigger: head, start: "top 70%", end: "bottom top", scrub: 0.6 };
    gsap.to(head.querySelector("[data-work-a]"), { xPercent: c.mobile ? 6 : 14, ease: "none", scrollTrigger: scrub });
    gsap.to(head.querySelector("[data-work-b]"), { xPercent: c.mobile ? -4 : -8, scale: 1.08, ease: "none", scrollTrigger: scrub });
    gsap.to(head.querySelector("[data-work-count]"), { rotation: 90, ease: "none", scrollTrigger: scrub });
  }
  const reel = el.querySelector<HTMLElement>("[data-reel]");
  return reel ? createReel(reel, { compact: c.mobile }) : undefined;
};

/** "DormDeal" → ["Dorm", "Deal"]; single words stay whole. */
function titleLines(title: string) {
  return title.replace(/([a-z])([A-Z])/g, "$1 $2").split(" ");
}

function ExternalLink({ href, children, label }: { href: string; children: ReactNode; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="u-link">
      {children}
      <span aria-hidden="true"> ↗</span>
      <span className="sr-only"> {label} (opens in a new tab)</span>
    </a>
  );
}

function ReelProject({ project: p, index, video }: { project: Project; index: number; video: boolean }) {
  const comp = compositionFor(index);
  const lines = titleLines(p.title);
  const title = lines.map((line, j) => (
    <span key={j} className="project__line" data-project-line>
      {line}
    </span>
  ));
  const media = (
    <>
      <MediaStill project={p} sizes="100vw" />
      {video ? <MediaVideo project={p} /> : null}
    </>
  );

  return (
    <li className={`project project--${comp.layout}`} data-project data-lines={lines.length}>
      <div className="project__mask" data-project-mask>
        {/* Mouse convenience: the whole image opens the project. Keyboard users get the title link. */}
        {p.live ? (
          <a
            href={p.live}
            target="_blank"
            rel="noopener noreferrer"
            className="project__media"
            tabIndex={-1}
            aria-hidden="true"
            data-project-media
            data-cursor="project"
            data-cursor-label={p.cursor}
          >
            {media}
          </a>
        ) : (
          <div className="project__media" data-project-media data-cursor="project" data-cursor-label={p.cursor}>
            {media}
          </div>
        )}
        <span className="project__shade" data-project-shade aria-hidden="true" />
      </div>

      <p className="project__num tabular" data-project-num aria-hidden="true">
        {p.index}
      </p>

      <h3 className="project__title">
        {p.live ? (
          <a
            href={p.live}
            target="_blank"
            rel="noopener noreferrer"
            className="project__title-link"
            data-cursor="project"
            data-cursor-label={p.cursor}
          >
            {title}
            <span className="sr-only">
              : {p.category}, {p.year}. Opens the live project in a new tab.
            </span>
          </a>
        ) : (
          <span className="project__title-link" data-cursor="project" data-cursor-label={p.cursor}>
            {title}
            <span className="sr-only">
              : {p.category}, {p.year}.
            </span>
          </span>
        )}
      </h3>

      <p className="project__cat" data-project-cat>
        {p.category}
      </p>

      <div className="project__details" data-project-details>
        <p className="project__desc">{p.description}</p>
        <dl className="project__facts t-label">
          <div>
            <dt>Year</dt>
            <dd className="tabular">{p.year}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{p.stack.join(" / ")}</dd>
          </div>
          {p.status ? (
            <div>
              <dt>Status</dt>
              <dd>{p.status}</dd>
            </div>
          ) : null}
        </dl>
        {p.live || p.source ? (
          <p className="project__links t-label">
            {p.live ? (
              <ExternalLink href={p.live} label={`${p.title} live`}>
                {p.cursor === "Play" ? "Play it" : "Live site"}
              </ExternalLink>
            ) : null}
            {p.source ? (
              <ExternalLink href={p.source} label={`${p.title} source code`}>
                Source
              </ExternalLink>
            ) : null}
          </p>
        ) : null}
      </div>
    </li>
  );
}

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  // Only read after `armed` flips (post-hydration), so server and client markup still match.
  const [saveData] = useState(saveDataEnabled);
  const motion = useMediaQuery(MQ.motion);

  useMotion(root, setupWork);

  // Recordings are mounted once the reel is about a screen away (never with
  // reduced motion or Save-Data: the poster frame is shown instead).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setArmed(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const video = armed && motion && !saveData;

  return (
    <section ref={root} id="work" tabIndex={-1} className="work" aria-labelledby="work-title">
      <header className="grid-12 work__head" data-work-head>
        <p className="work__label t-label col-span-2 lg:col-span-3" data-rise>
          (02) — Selected work
        </p>
        <p className="work__years t-label tabular col-span-2 md:col-start-5 lg:col-start-10 lg:col-span-3" data-rise>
          2024 — {site.year}
        </p>
        <h2 id="work-title" className="work__title col-span-full">
          <span className="work__title-a" data-work-a>
            <Line>Selected</Line>
          </span>
          <span className="work__title-b" data-work-b>
            <Line>Work</Line>
            <sup className="work__count t-label tabular" data-work-count>
              ({count})
            </sup>
          </span>
        </h2>
        <p className="work__intro t-small t-muted col-span-full md:col-span-3 lg:col-start-9 lg:col-span-4" data-rise>
          Products, platforms and experiments. Each one opens in a frame of its own; every title links to the live
          project.
        </p>
      </header>

      <div className="reel" data-reel style={{ "--count": projects.length } as CSSProperties}>
        <div className="reel__stage" data-reel-stage>
          <ol className="reel__list">
            {projects.map((project, i) => (
              <ReelProject key={project.slug} project={project} index={i} video={video} />
            ))}
          </ol>
          <div className="reel__hud t-label" aria-hidden="true">
            <span className="tabular">
              (<span data-reel-current>01</span>/{count})
            </span>
            <span className="reel__progress">
              <span data-reel-progress />
            </span>
            <span>Selected work</span>
          </div>
        </div>
      </div>
    </section>
  );
}

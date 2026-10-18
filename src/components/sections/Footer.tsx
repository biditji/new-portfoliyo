"use client";

import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/data/site";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import LocalTime from "../LocalTime";
import Magnetic from "../Magnetic";
import RollText from "../RollText";
import ScrollLink from "../ScrollLink";

const setupFooter: MotionSetup = (el, c) => {
  if (!c.motion) return;
  // The name rises out of the bottom edge as the page ends.
  gsap.fromTo(
    el.querySelector("[data-footer-name]"),
    { yPercent: 70 },
    { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 0.6 } }
  );
};

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  useMotion(root, setupFooter);

  return (
    <footer ref={root} id="site-footer" data-theme="light" className="footer">
      <div className="grid-12 footer__grid t-label">
        <p className="col-span-2 lg:col-span-3">{site.name}</p>
        <p className="col-span-2 lg:col-span-3">{site.roles.join(" / ")}</p>
        <p className="col-span-2 lg:col-span-2">
          {site.location} — <LocalTime />
        </p>
        <p className="hidden lg:block lg:col-span-2 t-muted">Alt + G — Grid</p>
        <p className="col-span-1 lg:col-span-1 tabular">©{site.year}</p>
        <p className="col-span-1 lg:col-span-1 text-right">
          <Magnetic strength={0.25}>
            <ScrollLink href="#top" className="footer__top">
              <RollText>Back to top</RollText> <span aria-hidden="true">↑</span>
            </ScrollLink>
          </Magnetic>
        </p>
      </div>
      <p className="footer__name" aria-hidden="true">
        <span className="footer__name-in" data-footer-name>
          {site.name}
        </span>
      </p>
    </footer>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { mailto, site } from "@/data/site";
import { useMotion, type MotionSetup } from "@/hooks/useMotion";
import { createContactScene } from "@/animations/contact";
import { createStretch } from "@/animations/stretch";
import Magnetic from "../Magnetic";
import MessageLink from "../MessageLink";
import RollText from "../RollText";

const LINES = ["Let’s", "build", "something"];

const setupContact: MotionSetup = (el, c) => {
  if (!c.motion) return;
  const scene = createContactScene(el, { compact: c.mobile });
  const title = el.querySelector<HTMLElement>("[data-contact-light] [data-contact-title]");
  const unstretch = c.fine && c.desktop && title ? createStretch(title, { enabled: scene.settled }) : null;
  return () => {
    scene.dispose();
    unstretch?.();
  };
};

/** The headline, letter by letter (identical markup in both layers keeps them aligned). */
function Headline({ stretch = false }: { stretch?: boolean }) {
  return (
    <span className="contact__title-inner" aria-hidden="true">
      {LINES.map((line, i) => (
        <span key={line} className={`contact__line contact__line--${i}`} data-contact-line>
          {Array.from(line).map((char, j) => (
            <span key={j} className="contact__char" data-stretch={stretch ? "" : undefined}>
              {char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useMotion(root, setupContact);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = mailto;
    }
  };

  return (
    <section
      ref={root}
      id="contact"
      tabIndex={-1}
      className="contact"
      data-scroll-anchor="end"
      aria-labelledby="contact-title"
    >
      <div className="contact__stage" data-contact-stage>
        {/* Before: the dark composition (decorative twin of the one below). */}
        <div className="contact__layer contact__layer--dark" data-contact-dark aria-hidden="true">
          <span className="contact__ring" data-contact-ring />
          <p className="contact__title">
            <Headline />
          </p>
        </div>

        {/* After: the real content, revealed through the expanding circle. */}
        <div className="contact__layer contact__layer--light" data-theme="light" data-contact-light>
          <div className="contact__top t-label">
            <p data-contact-info>(06) — Contact</p>
            <p className="contact__status" data-contact-info>
              <span className="status-dot" aria-hidden="true" />
              Available for work
            </p>
          </div>

          <span className="contact__ring" data-contact-ring aria-hidden="true" />
          <h2 id="contact-title" className="contact__title" data-contact-title>
            <span className="sr-only">Let’s build something</span>
            <Headline stretch />
          </h2>

          <div className="contact__bottom">
            <MessageLink className="contact__cta" data-contact-info data-cursor="link" data-cursor-label="Say hi">
              <span className="contact__cta-fill" aria-hidden="true" />
              <span className="contact__cta-text">Get in touch</span>
              <span className="contact__cta-arrow" data-message-origin aria-hidden="true">
                →
              </span>
              <span className="sr-only">: write me a message</span>
            </MessageLink>

            <ul className="contact__links">
              <li className="contact__link-item contact__link-item--email" data-contact-info>
                <span className="t-label t-muted">Email</span>
                <span className="contact__email-row">
                  <Magnetic strength={0.18}>
                    <a href={mailto} className="contact__link">
                      <RollText>{site.email}</RollText>
                    </a>
                  </Magnetic>
                  <button type="button" className="contact__copy t-label" onClick={copyEmail} aria-live="polite">
                    {copied ? "Copied" : "Copy"}
                  </button>
                </span>
              </li>
              {site.socials.map((link) => (
                <li key={link.label} className="contact__link-item" data-contact-info>
                  <span className="t-label t-muted">{link.label}</span>
                  <Magnetic strength={0.18}>
                    <a href={link.href} target="_blank" rel="noopener noreferrer" className="contact__link">
                      <RollText>{link.handle}</RollText>
                      <span aria-hidden="true"> ↗</span>
                      <span className="sr-only"> on {link.label} (opens in a new tab)</span>
                    </a>
                  </Magnetic>
                </li>
              ))}
              <li className="contact__link-item" data-contact-info>
                <span className="t-label t-muted">Résumé</span>
                <Magnetic strength={0.18}>
                  <a href={site.resume.href} download={site.resume.fileName} className="contact__link">
                    <RollText>Download</RollText>
                    <span aria-hidden="true"> ↓</span>
                    <span className="sr-only"> my résumé (PDF)</span>
                  </a>
                </Magnetic>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

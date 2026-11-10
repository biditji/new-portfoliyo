"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { $$, setInert } from "@/lib/dom";
import { MQ, matches } from "@/lib/media";
import { mailto, site } from "@/data/site";
import { projects } from "@/data/projects";
import { createMenuMotion } from "@/animations/menu";
import LocalTime from "./LocalTime";
import Magnetic from "./Magnetic";
import RollText from "./RollText";
import ScrollLink from "./ScrollLink";

type NavLink = { id: string; label: string; count?: string; quick?: boolean };

const LINKS: NavLink[] = [
  { id: "work", label: "Work", count: String(projects.length).padStart(2, "0"), quick: true },
  { id: "about", label: "About", quick: true },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact", quick: true },
];

/** While the menu is open the page behind it is inert (no focus, hidden from AT). */
function setPageInert(inert: boolean) {
  setInert("#main, #site-footer", inert);
}

export default function Navigation() {
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const motionRef = useRef<ReturnType<typeof createMenuMotion> | null>(null);
  const wasOpen = useRef(false);
  const [open, setOpen] = useState(false);

  const closeMenu = useCallback(() => {
    // Synchronous so a section can receive focus and be scrolled to in the
    // same click. Lenis must restart *before* the scroll: starting a stopped
    // instance resets it, which would cancel a scroll already in flight.
    setPageInert(false);
    getLenis()?.start();
    setOpen(false);
  }, []);

  // Active section -> aria-current on the matching links (DOM only, no re-renders).
  useEffect(() => {
    const ctx = gsap.context(() => {
      LINKS.forEach(({ id }) => {
        const section = document.getElementById(id);
        if (!section) return;
        ScrollTrigger.create({
          trigger: section,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: ({ isActive }) => {
            $$<HTMLAnchorElement>(document, `[data-nav-link="${id}"]`).forEach((link) => {
              if (isActive) link.setAttribute("aria-current", "location");
              else link.removeAttribute("aria-current");
            });
          },
        });
      });
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const motion = createMenuMotion(menu);
    motionRef.current = motion;
    return () => {
      motion.kill();
      motionRef.current = null;
    };
  }, []);

  // Open / close.
  useEffect(() => {
    const motion = motionRef.current;
    if (!motion) return;
    const lenis = getLenis();
    const reduced = matches(MQ.reduced);

    if (open) {
      wasOpen.current = true;
      lenis?.stop();
      setPageInert(true);
      motion.open(toggleRef.current, reduced);
      menuRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    } else if (wasOpen.current) {
      wasOpen.current = false;
      setPageInert(false);
      lenis?.start();
      motion.close(toggleRef.current, reduced);
    }
  }, [open]);

  // Escape closes; Tab is trapped between the toggle and the menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !menuRef.current) return;
      const focusables = [toggleRef.current, ...$$(menuRef.current, "a, button")].filter(
        (el): el is HTMLElement => el instanceof HTMLElement
      );
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closeMenu]);

  return (
    <>
      <header className="site-header">
        <div className="site-header__bar">
          <Magnetic strength={0.2}>
            <ScrollLink href="#top" className="nav-logo t-label" aria-label="Bidit Raj, back to top">
              <RollText>Bidit Raj</RollText>
              <sup aria-hidden="true">©</sup>
            </ScrollLink>
          </Magnetic>

          <div className="site-header__end">
            <nav aria-label="Primary" className="nav-quick">
              <ul className="nav-list">
                {LINKS.filter((link) => link.quick).map((link) => (
                  <li key={link.id}>
                    <Magnetic strength={0.25}>
                      <ScrollLink href={`#${link.id}`} className="nav-link t-label" data-nav-link={link.id}>
                        <RollText>{link.label}</RollText>
                        {link.count ? <sup className="nav-count">({link.count})</sup> : null}
                        <span className="nav-line" aria-hidden="true" />
                      </ScrollLink>
                    </Magnetic>
                  </li>
                ))}
                <li>
                  <Magnetic strength={0.25}>
                    <a href={site.resume.href} download={site.resume.fileName} className="nav-link t-label">
                      <RollText>Résumé</RollText>
                      <span aria-hidden="true">↓</span>
                      <span className="sr-only"> (PDF download)</span>
                      <span className="nav-line" aria-hidden="true" />
                    </a>
                  </Magnetic>
                </li>
              </ul>
            </nav>

            <Magnetic strength={0.3}>
              <button
                ref={toggleRef}
                type="button"
                className="menu-toggle t-label"
                aria-expanded={open}
                aria-controls="site-menu"
                onClick={() => (open ? closeMenu() : setOpen(true))}
              >
                <span className="menu-toggle__shape" aria-hidden="true" />
                <RollText>{open ? "Close" : "Menu"}</RollText>
              </button>
            </Magnetic>
          </div>
        </div>
      </header>

      <div ref={menuRef} id="site-menu" className="menu" data-theme="light">
        <div className="menu__geo" aria-hidden="true">
          <span className="menu__ring" data-menu-geo />
          <span className="menu__square" data-menu-geo />
          {/* The wrapper holds the static tilt; GSAP animates the line inside it. */}
          <span className="menu__diag">
            <span data-menu-geo />
          </span>
        </div>

        <nav aria-label="Menu" className="menu__nav">
          <ol className="menu__list">
            {LINKS.map((link, i) => (
              <li key={link.id} className="menu__item line-mask">
                <span className="line-inner" data-menu-line>
                  <ScrollLink href={`#${link.id}`} onNavigate={closeMenu} className="menu__link" data-nav-link={link.id}>
                    <span className="menu__index t-label tabular">0{i + 1}</span>
                    <span className="menu__word" data-menu-word>
                      {link.label}
                    </span>
                    {link.count ? <sup className="menu__count t-label tabular">({link.count})</sup> : null}
                  </ScrollLink>
                </span>
              </li>
            ))}
          </ol>
        </nav>

        <div className="menu__foot t-label">
          <span className="mask-inline">
            <span data-menu-foot>
              <a href={mailto} className="u-link">
                {site.email}
              </a>
            </span>
          </span>
          <span className="menu__socials">
            {site.socials.map((link) => (
              <span key={link.label} className="mask-inline">
                <span data-menu-foot>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className="u-link">
                    {link.label}
                    <span aria-hidden="true"> ↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </span>
              </span>
            ))}
            <span className="mask-inline">
              <span data-menu-foot>
                <a href={site.resume.href} download={site.resume.fileName} className="u-link">
                  Résumé
                  <span aria-hidden="true"> ↓</span>
                  <span className="sr-only"> (PDF download)</span>
                </a>
              </span>
            </span>
          </span>
          <span className="mask-inline">
            <span data-menu-foot>
              {site.location} — <LocalTime />
            </span>
          </span>
        </div>
      </div>
    </>
  );
}

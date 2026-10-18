"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { scrollToTarget } from "@/animations/transitions";

type ScrollLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: `#${string}`;
  /** Called right before scrolling starts (e.g. to close the mobile menu). */
  onNavigate?: () => void;
};

/**
 * In-page anchor that scrolls with Lenis (or natively with reduced motion)
 * and moves keyboard focus to the target section.
 */
export default function ScrollLink({ href, onClick, onNavigate, children, ...rest }: ScrollLinkProps) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    onNavigate?.();
    scrollToTarget(id === "top" ? 0 : target);
    target.focus({ preventScroll: true });
    window.history.replaceState(null, "", id === "top" ? window.location.pathname : href);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { mailto } from "@/data/site";
import { getMessenger } from "@/lib/messenger";

/**
 * Opens the messaging panel. It stays a real mailto link, so it still works
 * before hydration, without JavaScript, and for modified clicks.
 */
export default function MessageLink({ onClick, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const messenger = getMessenger();
    if (!messenger) return;
    e.preventDefault();
    messenger.open(e.currentTarget);
  };

  return (
    <a href={mailto} aria-haspopup="dialog" onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

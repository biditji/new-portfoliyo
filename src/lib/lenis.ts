import type Lenis from "lenis";

/**
 * Module-level handle to the active Lenis instance. Components only need
 * Lenis inside event handlers (scrollTo, stop/start), so a plain getter keeps
 * React out of the scroll loop entirely.
 */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function getLenis() {
  return instance;
}

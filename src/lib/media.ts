/** Media queries shared by CSS-in-JS decisions and gsap.matchMedia(). */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  fine: "(hover: hover) and (pointer: fine)",
  desktop: "(min-width: 1024px)",
  tablet: "(min-width: 768px) and (max-width: 1023.98px)",
  mobile: "(max-width: 767.98px)",
  landscape: "(orientation: landscape)",
  /** Desktop with a real mouse: the full cursor-driven experience. */
  desktopFine: "(min-width: 1024px) and (hover: hover) and (pointer: fine)",
} as const;

export function matches(query: string) {
  return typeof window !== "undefined" && window.matchMedia(query).matches;
}

export function saveDataEnabled() {
  if (typeof navigator === "undefined") return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(connection?.saveData);
}

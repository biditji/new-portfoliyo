import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

/**
 * Single place where GSAP plugins are registered. Every animation module
 * imports gsap from here so registration always happens exactly once.
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  // Mobile URL-bar show/hide should not trigger a full refresh.
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.config({ nullTargetWarn: false });
}

export { gsap, ScrollTrigger, SplitText };

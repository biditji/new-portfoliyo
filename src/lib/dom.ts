/** Typed querySelectorAll that returns a real array. */
export function $$<T extends Element = HTMLElement>(scope: ParentNode, selector: string): T[] {
  return Array.from(scope.querySelectorAll<T>(selector));
}

/** Marks everything matching `selector` inert (no focus, hidden from AT) while an overlay owns the screen. */
export function setInert(selector: string, inert: boolean) {
  $$(document, selector).forEach((el) => el.toggleAttribute("inert", inert));
}

/** Splits a phrase into word tokens while keeping the original spacing. */
export function toWords(text: string) {
  return text.split(" ").filter(Boolean);
}

/** Typed querySelectorAll that returns a real array. */
export function $$<T extends Element = HTMLElement>(scope: ParentNode, selector: string): T[] {
  return Array.from(scope.querySelectorAll<T>(selector));
}

/** Splits a phrase into word tokens while keeping the original spacing. */
export function toWords(text: string) {
  return text.split(" ").filter(Boolean);
}

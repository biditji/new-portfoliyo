/**
 * Module-level handle to the mounted messaging panel, the same idea as
 * lib/lenis.ts: triggers only need it inside event handlers, so a plain getter
 * keeps React state and context out of the sections that open it.
 */
export type Messenger = {
  /** Opens the panel out of `origin`, which also gets focus back on close. */
  open: (origin: HTMLElement) => void;
};

let instance: Messenger | null = null;

export function setMessenger(messenger: Messenger | null) {
  instance = messenger;
}

export function getMessenger() {
  return instance;
}

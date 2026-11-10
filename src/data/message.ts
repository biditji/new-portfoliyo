/**
 * Copy for the messaging panel behind "Get in touch". It makes no promise
 * about response times: add one here only if it is true.
 */
export const MESSAGE_LIMITS = { name: 120, email: 254, message: 4000 } as const;

export type MessageGlyph = "circle" | "square" | "triangle" | "ring";

/** One shape per topic, from the same vocabulary as the skills separators. */
export const MESSAGE_TOPICS: { value: string; glyph: MessageGlyph }[] = [
  { value: "Project", glyph: "circle" },
  { value: "Role", glyph: "square" },
  { value: "Collaboration", glyph: "triangle" },
  { value: "Just hi", glyph: "ring" },
];

export const messageCopy = {
  label: "(06.1) — Message",
  closeHint: "Esc to close",
  status: "Available for work",
  title: ["Tell me", "more"],
  send: "Send message",
  sending: "Sending",
  fields: {
    name: { label: "Name", placeholder: "Who’s writing?" },
    email: { label: "Email", placeholder: "Where should I reply?" },
    topic: { label: "About" },
    message: { label: "Message", placeholder: "What are you building? Links, timing and budget all help." },
  },
  errors: {
    name: "Add your name",
    emailMissing: "Add an email so I can reply",
    emailInvalid: "Check this email address",
    message: "Write a few words first",
  },
  failure: {
    generic: "That didn’t go through. Your message is still here. Try again, or",
    limited: "Too many messages in a row. Wait a few minutes, or",
    fallback: "email it instead",
  },
  back: "Back to the site",
  another: "Write another",
  copy: "Copy message",
  copied: "Copied",
  sent: {
    label: "(06.2) — Delivered",
    title: ["Message", "sent"],
    note: (name: string, email: string) => `Thanks, ${name}. I’ll reply to ${email}.`,
  },
  handoff: {
    label: "(06.2) — One more step",
    title: ["Almost", "there"],
    note: (to: string) =>
      `Your mail app should have opened with the message ready. Press send there. Nothing opened? Copy it and send it to ${to}.`,
    open: "Open mail app",
  },
} as const;

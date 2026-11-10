import { MESSAGE_LIMITS, MESSAGE_TOPICS, messageCopy } from "@/data/message";
import { site } from "@/data/site";

/** Shared by the panel and the route handler, so both apply the same rules. */
export type MessageDraft = { name: string; email: string; topic: string; message: string };
export type MessageField = "name" | "email" | "message";
export type MessageErrors = Partial<Record<MessageField, string>>;

/** The required fields, in the order the form shows them. */
export const MESSAGE_FIELDS: MessageField[] = ["name", "email", "message"];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateMessage(draft: MessageDraft): MessageErrors {
  const errors: MessageErrors = {};
  const name = draft.name.trim();
  const email = draft.email.trim();
  const message = draft.message.trim();
  const { errors: copy } = messageCopy;

  if (!name || name.length > MESSAGE_LIMITS.name) errors.name = copy.name;
  if (!email) errors.email = copy.emailMissing;
  else if (email.length > MESSAGE_LIMITS.email || !EMAIL.test(email)) errors.email = copy.emailInvalid;
  if (!message || message.length > MESSAGE_LIMITS.message) errors.message = copy.message;
  return errors;
}

/** Coerces an untrusted payload into a draft. Unknown topics become the default. */
export function toDraft(input: Record<string, unknown>): MessageDraft {
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const topic = text(input.topic);
  return {
    name: text(input.name),
    email: text(input.email),
    topic: MESSAGE_TOPICS.some((t) => t.value === topic) ? topic : MESSAGE_TOPICS[0].value,
    message: text(input.message),
  };
}

export function messageSubject(draft: MessageDraft) {
  return `${draft.topic} — ${draft.name.trim()}`.replace(/\s+/g, " ");
}

export function messageBody(draft: MessageDraft) {
  return `${draft.message.trim()}\n\n— ${draft.name.trim()}\n${draft.email.trim()}`;
}

/** The whole message as a mail draft, for when the site can't deliver it itself. */
export function messageMailto(draft: MessageDraft) {
  const subject = encodeURIComponent(messageSubject(draft));
  const body = encodeURIComponent(messageBody(draft));
  return `mailto:${site.email}?subject=${subject}&body=${body}`;
}

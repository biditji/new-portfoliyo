"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { DIAL_STEPS, createMessageMotion, type MessageMotion } from "@/animations/message";
import { MESSAGE_LIMITS, MESSAGE_TOPICS, messageCopy as copy } from "@/data/message";
import { mailto, site } from "@/data/site";
import { setInert } from "@/lib/dom";
import { getLenis } from "@/lib/lenis";
import { MQ, matches } from "@/lib/media";
import {
  MESSAGE_FIELDS,
  messageBody,
  messageMailto,
  validateMessage,
  type MessageDraft,
  type MessageErrors,
  type MessageField,
} from "@/lib/message";
import { setMessenger } from "@/lib/messenger";
import LocalTime from "./LocalTime";
import Magnetic from "./Magnetic";
import RollText from "./RollText";

type Phase = "compose" | "sending" | "sent" | "handoff";

const EMPTY: MessageDraft = { name: "", email: "", topic: MESSAGE_TOPICS[0].value, message: "" };/** The panel covers the header too, and brings its own bar and Close. */
const BEHIND = "#main, #site-footer, .site-header, .skip-link";
const SEND_TIMEOUT_MS = 15_000;
const TICKS = Array.from({ length: DIAL_STEPS }, (_, i) => i);

/** The label row over a field: number, label, then whatever the field reports. */
function FieldHead({
  index,
  htmlFor,
  id,
  label,
  error,
  errorId,
  children,
}: {
  index: string;
  htmlFor?: string;
  id?: string;
  label: string;
  error?: string;
  errorId?: string;
  children?: ReactNode;
}) {
  const text = (
    <>
      <span className="message__index tabular" aria-hidden="true">
        {index}
      </span>
      {label}
    </>
  );
  return (
    <div className="message__head t-label">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="message__label">
          {text}
        </label>
      ) : (
        <span id={id} className="message__label">
          {text}
        </span>
      )}
      {error ? (
        <span id={errorId} className="message__error">
          {error}
        </span>
      ) : null}
      {children}
    </div>
  );
}

/** Title, twice in the panel: a light extended line over a heavy condensed one. */
function Title({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={line} className={`line-mask message__mask message__title-${i === 0 ? "a" : "b"}`}>
          <span className="line-inner" data-message-line>
            <span className="message__word" data-message-word>
              {line}
            </span>
          </span>
        </span>
      ))}
    </>
  );
}

/**
 * Global chrome, like the menu: mounted outside <main> so it stays interactive
 * while the page behind it is inert. Opened through lib/messenger by
 * MessageLink; a draft survives closing, a delivered message doesn't.
 */
export default function MessagePanel() {
  const panelRef = useRef<HTMLDivElement>(null);
  const composeRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const doneTitleRef = useRef<HTMLHeadingElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const originRef = useRef<HTMLElement | null>(null);
  const motionRef = useRef<MessageMotion | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);

  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("compose");
  const [draft, setDraft] = useState<MessageDraft>(EMPTY);
  const [errors, setErrors] = useState<MessageErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const sending = phase === "sending";
  const finished = phase === "sent" || phase === "handoff";
  const ready = MESSAGE_FIELDS.filter((field) => !validateMessage(draft)[field]).length;

  const resetForm = useCallback(() => {
    setPhase("compose");
    setDraft(EMPTY);
    setErrors({});
    setFailure(null);
    setCopied(false);
  }, []);

  // The page stays inert until the circle has closed, so the trigger can't be re-clicked mid-animation.
  const close = useCallback(() => {
    if (sending) return;
    setOpen(false);
    const origin = originRef.current;
    motionRef.current?.close(origin, matches(MQ.reduced), () => {
      setInert(BEHIND, false);
      document.documentElement.classList.remove("message-open");
      getLenis()?.start();
      origin?.focus({ preventScroll: true });
      if (finished) resetForm();
    });
  }, [sending, finished, resetForm]);

  useEffect(() => {
    const panel = panelRef.current;
    const compose = composeRef.current;
    const done = doneRef.current;
    if (!panel || !compose || !done) return;
    const motion = createMessageMotion(panel, compose, done);
    motionRef.current = motion;
    setMessenger({
      open: (origin) => {
        originRef.current = origin;
        setOpen(true);
        getLenis()?.stop();
        setInert(BEHIND, true);
        document.documentElement.classList.add("message-open");
        motion.open(origin, matches(MQ.reduced));
        // With a real keyboard, type straight away. On touch, let the panel land before a keyboard covers it.
        (matches(MQ.fine) ? nameRef.current : titleRef.current)?.focus({ preventScroll: true });
      },
    });
    return () => {
      setMessenger(null);
      motion.kill();
      motionRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  useEffect(() => {
    motionRef.current?.dial(ready);
  }, [ready]);

  // The confirmation arrives out of the send arrow once React has written its copy.
  useEffect(() => {
    if (!finished) return;
    motionRef.current?.reveal(sendRef.current, matches(MQ.reduced));
    doneTitleRef.current?.focus({ preventScroll: true });
  }, [finished]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const change = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const next = { ...draft, [name]: value };
    setDraft(next);
    // Errors clear as soon as they're fixed; new ones only appear on send.
    if (errors[name as MessageField]) {
      setErrors({ ...errors, [name]: validateMessage(next)[name as MessageField] });
    }
  };

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phase !== "compose") return;

    const found = validateMessage(draft);
    setErrors(found);
    setFailure(null);
    const firstInvalid = MESSAGE_FIELDS.find((field) => found[field]);
    if (firstInvalid) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    const website = new FormData(e.currentTarget).get("website");
    setPhase("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, website }),
        signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      });
      if (res.ok) {
        setPhase("sent");
      } else if (res.status === 503 || res.status === 404) {
        // No delivery set up here: the visitor's own mail app sends it instead.
        window.location.href = messageMailto(draft);
        setPhase("handoff");
      } else {
        setFailure(res.status === 429 ? copy.failure.limited : copy.failure.generic);
        setPhase("compose");
      }
    } catch {
      setFailure(copy.failure.generic);
      setPhase("compose");
    }
  };

  const writeAnother = () => {
    motionRef.current?.dismiss(sendRef.current, matches(MQ.reduced), () => {
      resetForm();
      nameRef.current?.focus({ preventScroll: true });
    });
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageBody(draft));
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = messageMailto(draft);
    }
  };

  const done = phase === "handoff" ? copy.handoff : copy.sent;
  const firstName = draft.name.trim().split(/\s+/)[0] ?? "";
  const note = phase === "handoff" ? copy.handoff.note(site.email) : copy.sent.note(firstName, draft.email.trim());

  return (
    <div
      ref={panelRef}
      id="message-panel"
      className="message"
      role="dialog"
      aria-modal="true"
      aria-labelledby={finished ? "message-done-title" : "message-title"}
      data-lenis-prevent
    >
      {/* Blended like the site header, so it inverts over the paper confirmation. */}
      <div className="message__bar">
        <div className="site-header__bar">
          <p className="t-label">{finished ? done.label : copy.label}</p>
          <div className="site-header__end">
            <span className="message__hint t-label" aria-hidden="true">
              {copy.closeHint}
            </span>
            <Magnetic strength={0.3}>
              <button
                type="button"
                className="menu-toggle message__close t-label"
                aria-disabled={sending}
                onClick={close}
              >
                <span className="menu-toggle__shape" aria-hidden="true" />
                <RollText>Close</RollText>
              </button>
            </Magnetic>
          </div>
        </div>
      </div>

      <div ref={composeRef} className="message__compose" inert={finished}>
        <div className="message__geo" aria-hidden="true">
          <span className="message__ring" data-message-geo data-ready={ready === DIAL_STEPS}>
            {TICKS.map((i) => (
              <span key={i} className="hero__tick" style={{ "--i": i, "--n": DIAL_STEPS } as CSSProperties} />
            ))}
            <span className="hero__dial" data-message-dial>
              <span className="hero__ring-mark" />
            </span>
          </span>
        </div>

        <form className="message__form" onSubmit={send} noValidate>
          <div className="message__main">
            <div className="message__lead">
              <p className="t-label" data-message-rise>
                <span className="status-dot" aria-hidden="true" />
                {copy.status}
              </p>
              <h2 ref={titleRef} id="message-title" className="message__title" tabIndex={-1}>
                <Title lines={copy.title} />
              </h2>
            </div>

            <div className="message__fields">
              <div className="message__field" data-invalid={errors.name ? true : undefined} data-message-rise>
                <FieldHead
                  index="01"
                  htmlFor="message-name"
                  label={copy.fields.name.label}
                  error={errors.name}
                  errorId="message-name-error"
                />
                <input
                  ref={nameRef}
                  id="message-name"
                  name="name"
                  className="message__input"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={MESSAGE_LIMITS.name}
                  placeholder={copy.fields.name.placeholder}
                  value={draft.name}
                  onChange={change}
                  readOnly={sending}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? "message-name-error" : undefined}
                  data-cursor="text"
                />
                <span className="message__rule" data-message-rule aria-hidden="true" />
              </div>

              <div className="message__field" data-invalid={errors.email ? true : undefined} data-message-rise>
                <FieldHead
                  index="02"
                  htmlFor="message-email"
                  label={copy.fields.email.label}
                  error={errors.email}
                  errorId="message-email-error"
                />
                <input
                  id="message-email"
                  name="email"
                  className="message__input"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  maxLength={MESSAGE_LIMITS.email}
                  placeholder={copy.fields.email.placeholder}
                  value={draft.email}
                  onChange={change}
                  readOnly={sending}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? "message-email-error" : undefined}
                  data-cursor="text"
                />
                <span className="message__rule" data-message-rule aria-hidden="true" />
              </div>

              <div
                className="message__field message__field--wide"
                role="radiogroup"
                aria-labelledby="message-topic-label"
                data-message-rise
              >
                <FieldHead index="03" id="message-topic-label" label={copy.fields.topic.label} />
                <div className="message__topics">
                  {MESSAGE_TOPICS.map((topic) => (
                    <label key={topic.value} className="message__topic" data-cursor="link">
                      <input
                        type="radio"
                        name="topic"
                        value={topic.value}
                        checked={draft.topic === topic.value}
                        onChange={change}
                        disabled={sending}
                      />
                      <span className={`glyph glyph--${topic.glyph}`} aria-hidden="true" />
                      {topic.value}
                    </label>
                  ))}
                </div>
                <span className="message__rule" data-message-rule aria-hidden="true" />
              </div>

              <div
                className="message__field message__field--wide message__field--message"
                data-invalid={errors.message ? true : undefined}
                data-message-rise
              >
                <FieldHead
                  index="04"
                  htmlFor="message-text"
                  label={copy.fields.message.label}
                  error={errors.message}
                  errorId="message-text-error"
                >
                  <span className="message__count tabular" aria-hidden="true">
                    {draft.message.length}/{MESSAGE_LIMITS.message}
                  </span>
                </FieldHead>
                <textarea
                  id="message-text"
                  name="message"
                  className="message__input message__input--area"
                  rows={4}
                  required
                  maxLength={MESSAGE_LIMITS.message}
                  placeholder={copy.fields.message.placeholder}
                  value={draft.message}
                  onChange={change}
                  readOnly={sending}
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={errors.message ? "message-text-error" : undefined}
                  data-cursor="text"
                />
                <span className="message__rule" data-message-rule aria-hidden="true" />
              </div>

              {/* Hidden from people; bots that fill every field get filtered by the route handler. */}
              <div className="message__trap" aria-hidden="true">
                <label>
                  Website
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
            </div>
          </div>

          <div className="message__actions">
            <p className="message__failure t-label" role="status">
              {failure ? (
                <>
                  {failure}{" "}
                  <a href={messageMailto(draft)} className="message__failure-link">
                    {copy.failure.fallback}
                  </a>
                  .
                </>
              ) : null}
            </p>
            <button
              ref={sendRef}
              type="submit"
              className="contact__cta message__send"
              aria-busy={sending}
              data-cursor="link"
              data-cursor-label="Send"
              data-message-rise
            >
              <span className="contact__cta-fill" aria-hidden="true" />
              <span className="contact__cta-text">{sending ? copy.sending : copy.send}</span>
              <span className="message__arrow" data-message-origin aria-hidden="true">
                <span className="contact__cta-arrow">→</span>
              </span>
            </button>
          </div>
        </form>

        <div className="message__foot t-label" data-message-rise>
          <a href={mailto} className="u-link">
            {site.email}
          </a>
          <span className="menu__socials">
            {site.socials.map((link) => (
              <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="u-link">
                {link.label}
                <span aria-hidden="true"> ↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </span>
          <span>
            {site.location} — <LocalTime />
          </span>
        </div>
      </div>

      {/* The confirmation: the same frame on paper, arriving through a circle. */}
      <div ref={doneRef} className="message__done" data-theme="light">
        <div className="message__geo" aria-hidden="true">
          <span className="message__ring" data-message-geo />
        </div>

        <div className="message__done-main">
          <h2 ref={doneTitleRef} id="message-done-title" className="message__title" tabIndex={-1}>
            <Title lines={done.title} />
          </h2>
          <p className="message__note" data-message-rise>
            {note}
          </p>
        </div>

        <div className="message__done-actions">
          {phase === "handoff" ? (
            <a
              href={messageMailto(draft)}
              className="contact__cta"
              data-cursor="link"
              data-cursor-label="Open"
              data-message-rise
            >
              <span className="contact__cta-fill" aria-hidden="true" />
              <span className="contact__cta-text">{copy.handoff.open}</span>
              <span className="contact__cta-arrow" aria-hidden="true">
                →
              </span>
            </a>
          ) : (
            <button
              type="button"
              className="contact__cta message__send"
              onClick={close}
              data-cursor="link"
              data-cursor-label="Back"
              data-message-rise
            >
              <span className="contact__cta-fill" aria-hidden="true" />
              <span className="contact__cta-text">{copy.back}</span>
              <span className="contact__cta-arrow" aria-hidden="true">
                →
              </span>
            </button>
          )}
          <div className="message__foot t-label" data-message-rise>
            {phase === "handoff" ? (
              <>
                <button type="button" onClick={copyMessage} aria-live="polite">
                  <RollText>{copied ? copy.copied : copy.copy}</RollText>
                </button>
                <button type="button" onClick={close}>
                  <RollText>{copy.back}</RollText>
                </button>
              </>
            ) : (
              <button type="button" onClick={writeAnother}>
                <RollText>{copy.another}</RollText>
              </button>
            )}
            <span>
              {site.location} — <LocalTime />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

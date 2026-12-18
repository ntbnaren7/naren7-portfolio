import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Loader2, Mail, X } from "lucide-react";
import "../styles/subscribe-dialog.css";
import { blogs } from "../data/portfolio";
import {
  isValidEmail,
  subscribeToBlogs,
  type SubscribeResult,
} from "../lib/blog-subscribe";

type Status = "idle" | "submitting" | SubscribeResult;

const errorMessages: Partial<Record<Status, string>> = {
  invalid: "That doesn’t look like a valid email address.",
  unavailable: "Subscriptions aren’t open just yet. Please check back soon.",
  busy: "Lots of sign-ups right now. Please try again in a bit.",
  error: "Something went wrong. Please try again in a moment.",
};

export function BlogSubscribeDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const ids = useId();
  const titleId = `${ids}-title`;
  const noteId = `${ids}-note`;
  const messageId = `${ids}-message`;
  const latest = blogs[0];

  useEffect(() => {
    if (open && !dialog.current?.open) {
      dialog.current?.showModal();
      // showModal focuses the first control (the close button) by default.
      input.current?.focus();
    }
    if (!open) dialog.current?.close();
  }, [open]);

  // Start fresh each time the dialog is reopened after a finished attempt.
  useEffect(() => {
    if (open) {
      setStatus((current) =>
        current === "subscribed" || current === "pending" ? "idle" : current,
      );
    }
  }, [open]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.trim();
    if (!isValidEmail(address)) {
      setStatus("invalid");
      return;
    }
    setStatus("submitting");
    const result = await subscribeToBlogs(address, website);
    setStatus(result);
    if (result === "subscribed" || result === "pending") {
      setSentTo(address);
      setEmail("");
    }
  }

  const done = status === "subscribed" || status === "pending";
  const errorMessage = errorMessages[status];

  return (
    <dialog
      ref={dialog}
      className="subscribe-dialog"
      aria-labelledby={titleId}
      aria-describedby={noteId}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {/* The card, like the link previews: the mercury car fills it, and the
          left side is darkened for the text and the email field. */}
      <img
        className="sd-art"
        src="/images/about/banners/mercury.webp"
        alt=""
        width={1800}
        height={600}
        decoding="async"
      />
      <div className="sd-shade" aria-hidden="true" />
      <button
        type="button"
        className="sd-close"
        onClick={onClose}
        aria-label="Close"
      >
        <X size={15} strokeWidth={2.4} aria-hidden="true" />
      </button>

      <div className="sd-content">
        <div className="sd-main">
          <h2 id={titleId}>{done ? "You’re in" : "Get notified"}</h2>

          {done ? (
            <div className="subscribe-done" role="status">
              <p id={noteId} className="subscribe-note">
                Next time I publish, a link lands in <strong>{sentTo}</strong>.
                A short welcome email is on its way now.
              </p>
              <div className="subscribe-done-actions">
                <button type="button" className="sd-key" onClick={onClose}>
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form className="subscribe-form" onSubmit={onSubmit} noValidate>
              <p id={noteId} className="subscribe-note">
                One email with a link whenever I publish. No newsletter, nothing
                else.
              </p>
              {latest && (
                <a className="sd-latest" href={latest.url}>
                  <img
                    className="sd-latest-cover"
                    src={`/images/blogs/${latest.slug}/cover.webp`}
                    alt=""
                    width={72}
                    height={48}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="sd-latest-text">
                    <span className="sd-latest-label">Latest</span>
                    <span className="sd-latest-title">{latest.title}</span>
                    <span className="sd-latest-meta">
                      {latest.date} · {latest.readingTime}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={14}
                    className="sd-latest-arrow"
                    aria-hidden="true"
                  />
                </a>
              )}
              <label className="sr-only" htmlFor={`${ids}-email`}>
                Email address
              </label>
              <div
                className="subscribe-field"
                data-invalid={status === "invalid" || undefined}
              >
                <Mail
                  size={15}
                  className="subscribe-field-icon"
                  aria-hidden="true"
                />
                <input
                  id={`${ids}-email`}
                  type="email"
                  name="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  ref={input}
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (errorMessage) setStatus("idle");
                  }}
                  aria-invalid={status === "invalid" || undefined}
                  aria-describedby={errorMessage ? messageId : undefined}
                  disabled={status === "submitting"}
                />
                <button
                  type="submit"
                  className="sd-key subscribe-submit"
                  disabled={status === "submitting"}
                >
                  {status === "submitting" && (
                    <Loader2
                      size={14}
                      className="subscribe-spinner"
                      aria-hidden="true"
                    />
                  )}
                  {status === "submitting" ? "Sending…" : "Notify me"}
                </button>
              </div>
              {/* Honeypot: hidden from people, often filled in by bots. */}
              <input
                className="subscribe-honeypot"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
              />
              <p
                id={messageId}
                className="subscribe-message"
                role="alert"
                aria-live="polite"
              >
                {errorMessage}
              </p>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}

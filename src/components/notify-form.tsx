"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowRightIcon, CheckCircleIcon, SpinnerGapIcon, WarningCircleIcon } from "lite-icons-react";
import { isValidEmail, normalizeEmail } from "@/lib/notify";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "done" } | { kind: "error"; message: string };

const ERRORS: Record<string, string> = {
  invalid: "That email doesn’t look right. Check it and try again.",
  "rate-limited": "Too many tries in a short time. Wait a few minutes and try again.",
  unavailable: "Sign-ups are paused for a moment. Try again a bit later.",
  network: "Couldn’t reach Lite Logos. Check your connection and try again.",
};

/** "Notify me": one email field, a hidden honeypot, and one request at a time. */
export function NotifyForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const inFlight = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const emailId = `${id}-email`;
  const noteId = `${id}-note`;
  const errorId = `${id}-error`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Double-submit protection: a second click or Enter while sending does nothing.
    if (inFlight.current) return;
    const data = new FormData(event.currentTarget);
    const email = normalizeEmail(String(data.get("email") ?? ""));
    if (!isValidEmail(email)) {
      setStatus({ kind: "error", message: ERRORS.invalid });
      inputRef.current?.focus();
      return;
    }

    inFlight.current = true;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company: String(data.get("company") ?? "") }),
      });
      if (res.ok) {
        setStatus({ kind: "done" });
      } else {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setStatus({ kind: "error", message: ERRORS[body.error ?? ""] ?? ERRORS.unavailable });
      }
    } catch {
      setStatus({ kind: "error", message: ERRORS.network });
    } finally {
      inFlight.current = false;
    }
  }

  if (status.kind === "done") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 [animation:fade-up_240ms_var(--ease-out-soft)]">
        <CheckCircleIcon size={20} className="mt-0.5 shrink-0 text-success" />
        <div>
          <p className="text-[15px] font-medium text-fg">You’re on the list.</p>
          <p className="mt-1 text-[14px] text-fg-muted">We’ll send one email when Lite Logos launches. That’s it.</p>
        </div>
      </div>
    );
  }

  const sending = status.kind === "sending";
  const error = status.kind === "error" ? status.message : null;

  return (
    <form onSubmit={submit} noValidate aria-label="Notify me" className="w-full">
      <label htmlFor={emailId} className="block text-[13px] font-medium text-fg">
        Get notified at launch
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          ref={inputRef}
          id={emailId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${errorId} ${noteId}` : noteId}
          onChange={() => error && setStatus({ kind: "idle" })}
          className="h-11 w-full min-w-0 rounded-lg sm:flex-1 border border-line-strong bg-surface px-3.5 text-[15px] text-fg placeholder:text-fg-subtle transition-colors hover:border-fg-subtle focus-visible:border-fg focus-visible:outline-none aria-invalid:border-danger"
        />
        {/* Honeypot: hidden from people and assistive tech; bots that fill every field get a fake success. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Company
            <input type="text" name="company" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
        <button
          type="submit"
          aria-disabled={sending || undefined}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-fg px-4 text-[14px] font-medium text-inverse transition-opacity hover:opacity-90 aria-disabled:cursor-progress aria-disabled:opacity-70"
        >
          {sending ? <SpinnerGapIcon size={18} className="animate-spin" /> : null}
          {sending ? "Sending…" : "Notify me"}
          {sending ? null : <ArrowRightIcon size={18} />}
        </button>
      </div>
      <p id={errorId} role="alert" className="mt-2 flex items-start gap-1.5 text-[13px] text-danger empty:hidden">
        {error ? (
          <>
            <WarningCircleIcon size={16} className="mt-px shrink-0" />
            {error}
          </>
        ) : null}
      </p>
      <p id={noteId} className="mt-2 text-[13px] text-fg-subtle">
        One email at launch. Your address is never shown or shared.
      </p>
    </form>
  );
}

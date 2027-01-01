"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  ContactValidationError,
  contactFormLimits,
  createContactAdapter,
  validateContactFormInput,
  type ContactField,
  type ContactFieldErrors,
  type ContactFormInput,
  type ContactProviderConfig,
} from "@/lib/contact-provider";
import styles from "./ContactProviderPanel.module.css";

const emptyInput: ContactFormInput = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const fieldOrder: readonly ContactField[] = ["name", "email", "subject", "message"];

type SubmissionStatus =
  | { kind: "idle" }
  | { kind: "submitting"; message: string }
  | { kind: "success"; message: string }
  | { kind: "error"; message: string };

type AbortKind = "cancelled" | "timed-out" | "unmounted" | null;

export interface ContactProviderPanelProps {
  config: ContactProviderConfig | null;
  email: string;
  timeoutMs?: number;
}

function fieldErrorId(field: ContactField): string {
  return `contact-${field}-error`;
}

export function ContactProviderPanel({
  config,
  email,
  timeoutMs = 10_000,
}: ContactProviderPanelProps) {
  const [input, setInput] = useState<ContactFormInput>(emptyInput);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [status, setStatus] = useState<SubmissionStatus>({ kind: "idle" });
  const formTitleId = useId();
  const activeController = useRef<AbortController | null>(null);
  const abortKind = useRef<AbortKind>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      abortKind.current = "unmounted";
      activeController.current?.abort();
    };
  }, []);

  if (!config) {
    return (
      <div className={styles.directActions} data-contact-provider="unconfigured">
        <h3>Contact directly</h3>
        <p>The message form is not configured. Email remains available without a third party.</p>
        <a href={`mailto:${email}`}>
          <span>Write by email</span>
          <span className={styles.externalNote}>Opens your email app</span>
        </a>
      </div>
    );
  }

  const adapter = createContactAdapter(config);
  const isSubmitting = status.kind === "submitting";

  function updateField(field: ContactField, value: string) {
    setInput((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });

    if (status.kind !== "idle" && status.kind !== "submitting") {
      setStatus({ kind: "idle" });
    }
  }

  function focusFirstInvalidField(errors: ContactFieldErrors) {
    const firstInvalid = fieldOrder.find((field) => errors[field]);
    if (!firstInvalid) return;

    window.setTimeout(() => {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
    }, 0);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      validateContactFormInput(input);
    } catch (error) {
      if (error instanceof ContactValidationError) {
        setFieldErrors(error.fieldErrors);
        setStatus({ kind: "error", message: "Check the highlighted fields and try again." });
        focusFirstInvalidField(error.fieldErrors);
        return;
      }
      throw error;
    }

    setFieldErrors({});
    setStatus({ kind: "submitting", message: "Sending your message…" });
    abortKind.current = null;

    const controller = new AbortController();
    activeController.current = controller;
    const timeout = window.setTimeout(() => {
      abortKind.current = "timed-out";
      controller.abort();
    }, timeoutMs);

    try {
      await adapter.submit(input, controller.signal);
      if (!mounted.current) return;

      setInput(emptyInput);
      setStatus({
        kind: "success",
        message: "Message sent. Jehadur will reply by email.",
      });
    } catch {
      if (!mounted.current || abortKind.current === "unmounted") return;

      const message =
        abortKind.current === "cancelled"
          ? "Sending cancelled. Your message is still here."
          : abortKind.current === "timed-out"
            ? "The contact provider took too long. Your message is still here."
            : "The contact provider could not send your message. Your message is still here.";
      setStatus({ kind: "error", message });
    } finally {
      window.clearTimeout(timeout);
      if (activeController.current === controller) {
        activeController.current = null;
      }
      abortKind.current = null;
    }
  }

  function cancelSubmission() {
    if (!activeController.current) return;
    abortKind.current = "cancelled";
    activeController.current.abort();
  }

  return (
    <div className={styles.providerPanel} data-contact-provider={config.provider}>
      <div className={styles.formHeading}>
        <h3 id={formTitleId}>Send a message</h3>
        <p>All fields are required. Nothing entered here is sent to analytics.</p>
      </div>

      <form
        aria-labelledby={formTitleId}
        className={styles.form}
        noValidate
        onSubmit={handleSubmit}
      >
        <div className={styles.fieldGrid}>
          <div className={styles.field}>
            <label htmlFor="contact-name">Name</label>
            <input
              aria-describedby={fieldErrors.name ? fieldErrorId("name") : undefined}
              aria-invalid={fieldErrors.name ? "true" : undefined}
              autoComplete="name"
              disabled={isSubmitting}
              id="contact-name"
              maxLength={contactFormLimits.name.max}
              name="name"
              onChange={(event) => updateField("name", event.target.value)}
              required
              value={input.name}
            />
            {fieldErrors.name ? (
              <span className={styles.fieldError} id={fieldErrorId("name")}>
                {fieldErrors.name}
              </span>
            ) : null}
          </div>

          <div className={styles.field}>
            <label htmlFor="contact-email">Email</label>
            <input
              aria-describedby={fieldErrors.email ? fieldErrorId("email") : undefined}
              aria-invalid={fieldErrors.email ? "true" : undefined}
              autoComplete="email"
              disabled={isSubmitting}
              id="contact-email"
              inputMode="email"
              maxLength={contactFormLimits.email.max}
              name="email"
              onChange={(event) => updateField("email", event.target.value)}
              required
              type="email"
              value={input.email}
            />
            {fieldErrors.email ? (
              <span className={styles.fieldError} id={fieldErrorId("email")}>
                {fieldErrors.email}
              </span>
            ) : null}
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="contact-subject">Subject</label>
          <input
            aria-describedby={fieldErrors.subject ? fieldErrorId("subject") : undefined}
            aria-invalid={fieldErrors.subject ? "true" : undefined}
            disabled={isSubmitting}
            id="contact-subject"
            maxLength={contactFormLimits.subject.max}
            name="subject"
            onChange={(event) => updateField("subject", event.target.value)}
            required
            value={input.subject}
          />
          {fieldErrors.subject ? (
            <span className={styles.fieldError} id={fieldErrorId("subject")}>
              {fieldErrors.subject}
            </span>
          ) : null}
        </div>

        <div className={styles.field}>
          <label htmlFor="contact-message">Message</label>
          <textarea
            aria-describedby={fieldErrors.message ? fieldErrorId("message") : undefined}
            aria-invalid={fieldErrors.message ? "true" : undefined}
            disabled={isSubmitting}
            id="contact-message"
            maxLength={contactFormLimits.message.max}
            name="message"
            onChange={(event) => updateField("message", event.target.value)}
            required
            rows={6}
            value={input.message}
          />
          {fieldErrors.message ? (
            <span className={styles.fieldError} id={fieldErrorId("message")}>
              {fieldErrors.message}
            </span>
          ) : null}
        </div>

        <div className={styles.formActions}>
          <button className={styles.submitButton} disabled={isSubmitting} type="submit">
            {isSubmitting ? "Sending…" : "Send message"}
          </button>
          {isSubmitting ? (
            <button className={styles.cancelButton} onClick={cancelSubmission} type="button">
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      {status.kind !== "idle" ? (
        <p
          className={status.kind === "error" ? styles.errorStatus : styles.status}
          role={status.kind === "error" ? "alert" : "status"}
        >
          {status.message}
        </p>
      ) : null}

      <p className={styles.emailFallback}>
        Prefer email, or need another route?{" "}
        <a href={`mailto:${email}`}>
          <span>Email Jehadur directly</span>
          <span className={styles.externalNote}>Opens your email app</span>
        </a>
        .
      </p>
    </div>
  );
}

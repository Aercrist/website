"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Ticks } from "@/components/silicon/fx/chrome";
import { INTEREST_FORM, ROLE_OPTIONS } from "@/lib/interest-config";
import { cn } from "@/lib/silicon/cn";

type Role = (typeof ROLE_OPTIONS)[number];

type Errors = { email?: string; company?: string; role?: string };

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

// Stricter than type="email", which accepts a domain without a dot, like name@company.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(email: string, company: string, role: Role | ""): Errors {
  const errors: Errors = {};
  const trimmedEmail = email.trim();
  if (!trimmedEmail) errors.email = "Please enter your email address.";
  else if (!EMAIL_PATTERN.test(trimmedEmail)) errors.email = "Please enter a valid email address.";
  if (!company.trim()) errors.company = "Please enter your company name.";
  if (!role) errors.role = "Please choose the option that describes you.";
  return errors;
}

function Field({
  label,
  error,
  errorId,
  className,
  children,
}: {
  label: string;
  error?: string;
  errorId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("field", className)}>
      <label className="field">
        <span className="field__label">{label}</span>
        {children}
      </label>
      {error ? (
        <p id={errorId} className="field__error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function InterestSection() {
  const thanksRef = useRef<HTMLParagraphElement>(null);
  const failedRef = useRef<HTMLParagraphElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const companyRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [message, setMessage] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "failed" | "thanks">("idle");

  // Errors appear after the first submit attempt, then clear as each field is fixed.
  const errors = showErrors ? validate(email, company, role) : {};

  useEffect(() => {
    if (status === "thanks") thanksRef.current?.focus();
    else if (status === "failed") failedRef.current?.focus();
  }, [status]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const found = validate(email, company, role);
    if (found.email || found.company || found.role) {
      // Render the messages before moving focus, so the field is announced with its error.
      flushSync(() => setShowErrors(true));
      if (found.email) emailRef.current?.focus();
      else if (found.company) companyRef.current?.focus();
      else roleRef.current?.focus();
      return;
    }

    setStatus("submitting");

    const body = new URLSearchParams();
    const put = (entry: string, value: string) => {
      const trimmed = value.trim();
      if (trimmed) body.set(entry, trimmed);
    };

    put(INTEREST_FORM.ENTRY_NAME, name);
    put(INTEREST_FORM.ENTRY_EMAIL, email);
    put(INTEREST_FORM.ENTRY_COMPANY, company);
    put(INTEREST_FORM.ENTRY_ROLE, role);
    put(INTEREST_FORM.ENTRY_MESSAGE, message);

    try {
      // The no-cors response is opaque, so a resolved fetch is the only success signal.
      await fetch(INTEREST_FORM.FORM_ACTION_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
    } catch {
      // The request failed, for example offline or blocked by an extension.
      setStatus("failed");
      return;
    }

    setStatus("thanks");
  }

  return (
    <section id="interest" className="section relative">
      <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
      <div className="container cols close relative">
        <div id="contact" className="close__text">
          <h2>Tell us what you run.</h2>
          <p className="lead stage-lead">Ben, the founder, reads every message and replies himself.</p>
          <div className="founder">
            <Image src="/images/ben-blaine-headshot.png" alt="Ben Blaine" width={320} height={320} sizes="96px" />
            <div>
              <p className="founder__name">Ben Blaine</p>
              <p className="founder__role">Founder, in Cape Town</p>
              <p className="founder__links">
                <a href={MAILTO} className="link">
                  ben@aercrist.com
                </a>
                <a href="/about" className="link">
                  About Ben
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="close__form">
          {status === "thanks" ? (
            <p ref={thanksRef} tabIndex={-1} role="status" className="form form__thanks">
              Thanks. Ben will reply personally.
            </p>
          ) : (
            <form noValidate className="form relative" onSubmit={onSubmit}>
              <Ticks className="text-si-accent/70" />
              <div className="form__grid relative">
                <Field label="Name (optional)" className="form__wide">
                  <input
                    type="text"
                    name={INTEREST_FORM.ENTRY_NAME}
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="field__input"
                  />
                </Field>
                <Field label="Work email" error={errors.email} errorId="interest-email-error">
                  <input
                    ref={emailRef}
                    type="email"
                    name={INTEREST_FORM.ENTRY_EMAIL}
                    autoComplete="email"
                    required
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? "interest-email-error" : undefined}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="field__input"
                  />
                </Field>
                <Field label="Company" error={errors.company} errorId="interest-company-error">
                  <input
                    ref={companyRef}
                    type="text"
                    name={INTEREST_FORM.ENTRY_COMPANY}
                    autoComplete="organization"
                    required
                    aria-invalid={errors.company ? true : undefined}
                    aria-describedby={errors.company ? "interest-company-error" : undefined}
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    className="field__input"
                  />
                </Field>

                <fieldset
                  className="choices form__wide"
                  aria-describedby={errors.role ? "interest-role-error" : undefined}
                >
                  <legend>Which describes you?</legend>
                  <div className="choices__row">
                    {ROLE_OPTIONS.map((option, index) => (
                      <label key={option} className="choice">
                        <input
                          ref={index === 0 ? roleRef : undefined}
                          type="radio"
                          name={INTEREST_FORM.ENTRY_ROLE}
                          value={option}
                          required
                          checked={role === option}
                          onChange={() => setRole(option)}
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                  {errors.role ? (
                    <p id="interest-role-error" className="field__error">
                      {errors.role}
                    </p>
                  ) : null}
                </fieldset>

                <Field label="Message (optional)" className="form__wide">
                  <textarea
                    name={INTEREST_FORM.ENTRY_MESSAGE}
                    rows={3}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    className="field__input"
                  />
                </Field>

                <div className="form__wide">
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    aria-busy={status === "submitting"}
                    className="btn btn--accent form__submit si-border-beam si-cta-glow"
                  >
                    Register interest
                  </button>
                  {status === "failed" ? (
                    <p ref={failedRef} tabIndex={-1} role="alert" className="form__status">
                      Your details were not sent. Please try again, or email{" "}
                      <a href={MAILTO} className="link">
                        ben@aercrist.com
                      </a>
                      .
                    </p>
                  ) : null}
                  <p className="form__note">Please don&apos;t send confidential model weights or code.</p>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

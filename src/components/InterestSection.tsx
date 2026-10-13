"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Eyebrow, Shell, Ticks, h2Class } from "@/components/silicon/fx/chrome";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { INTEREST_FORM, ROLE_OPTIONS } from "@/lib/interest-config";
import { cn } from "@/lib/silicon/cn";

type Role = (typeof ROLE_OPTIONS)[number];

type Errors = { email?: string; company?: string; role?: string };

const MAILTO = "mailto:ben@aercrist.com?subject=Aercrist";

// Stricter than type="email", which accepts a domain without a dot, like name@company.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const labelClass = "font-mono text-[11px] uppercase tracking-widest text-si-muted";

const inputClass =
  "min-h-11 w-full border border-si-line bg-si-bg px-3 py-2 text-sm text-si-fg outline-none placeholder:text-si-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-si-cta aria-[invalid=true]:border-red-700";

const textareaClass = `${inputClass} min-h-24 resize-y`;

const errorClass = "text-sm text-red-700";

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
    <div className={cn("grid gap-2", className)}>
      <label className="grid gap-2">
        <span className={labelClass}>{label}</span>
        {children}
      </label>
      {error ? (
        <p id={errorId} className={errorClass}>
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
    <section id="interest" className="relative scroll-mt-24 bg-si-bg text-si-fg">
      <div aria-hidden className="si-dots pointer-events-none absolute inset-0" />
      <Shell className="py-16 md:py-24 lg:py-32">
        <Reveal>
          <Eyebrow index="06">Register interest</Eyebrow>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className={h2Class}>Tell us what you run.</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted">
            Only your name and message are optional.
          </p>
        </Reveal>

        {status === "thanks" ? (
          <p
            ref={thanksRef}
            tabIndex={-1}
            role="status"
            className="relative mt-10 max-w-[40rem] border border-si-line bg-white p-5 text-lg text-si-fg outline-none"
          >
            <Ticks className="text-si-accent/70" />
            <span className="relative z-10">Thanks. Ben will reply personally.</span>
          </p>
        ) : (
          <form
            noValidate
            className="relative mt-10 max-w-[40rem] border border-si-line bg-white p-5 md:p-6"
            onSubmit={onSubmit}
          >
            <Ticks className="text-si-accent/70" />
            <div className="relative z-10 grid gap-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" className="sm:col-span-2">
                  <input
                    type="text"
                    name={INTEREST_FORM.ENTRY_NAME}
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className={inputClass}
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
                    className={inputClass}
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
                    className={inputClass}
                  />
                </Field>
              </div>

              <fieldset
                className="border-0 p-0"
                aria-describedby={errors.role ? "interest-role-error" : undefined}
              >
                <legend className={labelClass}>Which describes you?</legend>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ROLE_OPTIONS.map((option, index) => (
                    <label
                      key={option}
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center border px-2.5 py-1.5 text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-si-cta",
                        role === option
                          ? "border-si-accent bg-si-bg text-si-accent"
                          : "border-si-line text-si-muted hover:text-si-fg",
                      )}
                    >
                      <input
                        ref={index === 0 ? roleRef : undefined}
                        type="radio"
                        name={INTEREST_FORM.ENTRY_ROLE}
                        value={option}
                        required
                        checked={role === option}
                        onChange={() => setRole(option)}
                        className="sr-only"
                      />
                      {option}
                    </label>
                  ))}
                </div>
                {errors.role ? (
                  <p id="interest-role-error" className={cn("mt-2", errorClass)}>
                    {errors.role}
                  </p>
                ) : null}
              </fieldset>

              <Field label="Message">
                <textarea
                  name={INTEREST_FORM.ENTRY_MESSAGE}
                  rows={3}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className={textareaClass}
                />
              </Field>

              <div>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  aria-busy={status === "submitting"}
                  className="si-border-beam si-cta-glow inline-flex min-h-11 w-full items-center justify-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink disabled:opacity-60"
                >
                  Register interest
                </button>
                {status === "failed" ? (
                  <p
                    ref={failedRef}
                    tabIndex={-1}
                    role="alert"
                    className={cn("mt-3 outline-none", errorClass)}
                  >
                    Your details were not sent. Please try again, or email{" "}
                    <a href={MAILTO} className="underline">
                      ben@aercrist.com
                    </a>
                    .
                  </p>
                ) : null}
                <p className="mt-3 text-xs text-si-muted">
                  Please don&apos;t send confidential model weights or code.
                </p>
              </div>
            </div>
          </form>
        )}
      </Shell>
    </section>
  );
}

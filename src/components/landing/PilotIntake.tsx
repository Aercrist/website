"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CONTACT_EMAIL } from "@/lib/site-map";
import { INVESTOR_EVENT } from "./InvestorDeckLink";

/* The landing page's pilot form. Like the contact page's intake, the brief is written into an email to
   partners@aercrist.com, so nothing is lost to a form that fails quietly. On send it opens that email and the form
   gives way to a confirmation at once, with the brief summarised and a copy button for webmail.
   The Investor Deck links preselect Investor through INVESTOR_EVENT, and /?for=investor#contact does the same. */

const ORG_TYPES = ["Enterprise", "Industrial", "Robotics", "Investor"] as const;
const BOTTLENECKS = ["Power", "Bandwidth", "Latency", "Expert Skill Scale"] as const;
type OrgType = (typeof ORG_TYPES)[number];
type Bottleneck = (typeof BOTTLENECKS)[number];
type Field = "name" | "email" | "org" | "bottleneck";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const NEXT: Record<OrgType, string> = {
  Enterprise: "Send it, and the engineering team comes back with times for a scoping call and a few questions on your site, sensors and the decision you want automated.",
  Industrial: "Send it, and the engineering team comes back with times for a scoping call and a few questions on your site, sensors and the decision you want automated.",
  Robotics: "Send it, and the engineering team comes back with times for a scoping call and a few questions on your platform, sensors and control loop.",
  Investor: "Send it, and we come back with the investor deck and times to walk through it with the founding team.",
};

function Choices<T extends string>({
  id,
  legend,
  options,
  value,
  error,
  onChange,
}: {
  id: string;
  legend: string;
  options: readonly T[];
  value: T | "";
  error?: string;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="choices" data-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined}>
      <legend>{legend}</legend>
      <div className="choices__row">
        {options.map((option, i) => (
          <label key={option} className="choice">
            <input
              type="radio"
              id={i === 0 ? id : undefined}
              name={id}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            {option}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-err`} className="field__error pilot__error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function PilotIntake() {
  const id = useId();
  const doneRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [org, setOrg] = useState<OrgType | "">("");
  const [bottleneck, setBottleneck] = useState<Bottleneck | "">("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  // Investor Deck, from a link on this page or from /?for=investor.
  useEffect(() => {
    const pick = () => setOrg("Investor");
    if (new URLSearchParams(window.location.search).get("for") === "investor") pick();
    window.addEventListener(INVESTOR_EVENT, pick);
    return () => window.removeEventListener(INVESTOR_EVENT, pick);
  }, []);

  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  const subject = ["Pilot conversation", org, name.trim()].filter(Boolean).join(" · ");
  const body = [
    org === "Investor" ? "I'd like the Aercrist investor deck." : "I'd like to scope an edge pilot.",
    "",
    `Name: ${name.trim()}`,
    `Work email: ${email.trim()}`,
    `Organization type: ${org}`,
    `Primary bottleneck: ${bottleneck}`,
    "",
    message.trim() || "—",
  ].join("\n");
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  function submit(event: FormEvent) {
    event.preventDefault();
    const next: Partial<Record<Field, string>> = {};
    if (!name.trim()) next.name = "Add your name.";
    if (!EMAIL_RE.test(email.trim())) next.email = "Add a valid work email.";
    if (!org) next.org = "Choose your organization type.";
    if (!bottleneck) next.bottleneck = "Choose your primary bottleneck.";
    setErrors(next);
    const first = (Object.keys(next) as Field[])[0];
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    window.location.href = mailto;
    setSent(true);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`To: ${CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (sent && org && bottleneck) {
    return (
      <div ref={doneRef} tabIndex={-1} className="form pilot pilot__done" role="status">
        <span className="pilot__check" aria-hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <p className="pilot__thanks">Thanks, {name.trim().split(/\s+/)[0]}. Your brief is ready.</p>
        <p className="pilot__next">
          It has opened in your mail app, addressed to {CONTACT_EMAIL}. {NEXT[org]}
        </p>
        <dl className="pilot__summary">
          <div>
            <dt>Reply to</dt>
            <dd>{email.trim()}</dd>
          </div>
          <div>
            <dt>Organization</dt>
            <dd>{org}</dd>
          </div>
          <div>
            <dt>Bottleneck</dt>
            <dd>{bottleneck}</dd>
          </div>
        </dl>
        <div className="pilot__actions">
          <button type="button" className="btn" onClick={copy}>
            {copied ? "Brief copied" : "Copy the brief for webmail"}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSent(false);
              setCopied(false);
            }}
          >
            Edit the brief
          </button>
        </div>
      </div>
    );
  }

  const err = (field: Field) =>
    errors[field] ? (
      <span id={`${id}-${field}-err`} className="field__error">
        {errors[field]}
      </span>
    ) : null;
  const a11y = (field: Field) => ({
    id: `${id}-${field}`,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${id}-${field}-err` : undefined,
  });

  return (
    <form className="form pilot" onSubmit={submit} noValidate>
      <div className="form__grid">
        <label className="field" htmlFor={`${id}-name`}>
          <span className="field__label">Name</span>
          <input
            {...a11y("name")}
            type="text"
            autoComplete="name"
            className="field__input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {err("name")}
        </label>
        <label className="field" htmlFor={`${id}-email`}>
          <span className="field__label">Work email</span>
          <input
            {...a11y("email")}
            type="email"
            autoComplete="email"
            className="field__input"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {err("email")}
        </label>
        <div className="form__wide">
          <Choices id={`${id}-org`} legend="Organization type" options={ORG_TYPES} value={org} error={errors.org} onChange={setOrg} />
        </div>
        <div className="form__wide">
          <Choices
            id={`${id}-bottleneck`}
            legend="Primary bottleneck"
            options={BOTTLENECKS}
            value={bottleneck}
            error={errors.bottleneck}
            onChange={setBottleneck}
          />
        </div>
        <label className="field form__wide" htmlFor={`${id}-message`}>
          <span className="field__label">Message (optional)</span>
          <textarea
            id={`${id}-message`}
            rows={4}
            className="field__input pilot__message"
            placeholder={
              org === "Investor"
                ? "Your fund, the stage you invest at, and what you'd like to see in the deck."
                : "Your site, your sensors, and the decision you want made at the edge."
            }
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </label>
      </div>
      <div className="pilot__actions">
        <button type="submit" className="btn btn--accent">
          {org === "Investor" ? "Request the Investor Deck" : "Start a Pilot Conversation"}
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </button>
      </div>
      <p className="form__note">Your brief opens as an email to {CONTACT_EMAIL}, ready to send.</p>
    </form>
  );
}

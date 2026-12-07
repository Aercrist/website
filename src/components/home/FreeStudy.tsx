"use client";

import Link from "next/link";
import { useId, useMemo, useRef, useState, type FormEvent } from "react";
import { CONTACT_EMAIL } from "@/lib/site-map";

/* The landing page's offer: a free first-look study of your model on its own chip. Share the model, your data, or
   both. Small links to the studies we have already published show what one looks like. Like the contact page's intake, the request is
   written into an email to partners@aercrist.com (or copied, for webmail): no backend, nothing lost to a form that
   fails quietly. Weights and data never go through the form; they change hands under NDA after we reply. */

const SHARE = [
  { id: "arch", label: "Architecture / config" },
  { id: "weights", label: "Weights" },
  { id: "data", label: "Data or traces" },
] as const;

const STEPS = [
  {
    n: "01",
    title: "Share your model, your data, or both",
    body: "A Hugging Face link or model card is enough to start. Weights, sample data and traces sharpen the numbers, and change hands only under NDA.",
  },
  {
    n: "02",
    title: "We design its chip",
    body: "A first-pass ASIC core for that one model: dataflow, precision and where every weight lives, tuned for what matters to you.",
  },
  {
    n: "03",
    title: "You get the numbers",
    body: "Energy per token, speed, die area and unit cost against what you run today, and what a full build would take.",
  },
];

/* What a study looks like: the three we have published, by model. */
const PAST = [
  { model: "Ternary Bonsai 2.5 27B", what: "weights held on chip", href: "/model-on-chip/studies/ternary-bonsai-27b-silicon" },
  { model: "Inkling 2 Small", what: "the inner loop, laid out", href: "/model-on-chip/studies/inkling-2-small-inner-loop-silicon" },
  { model: "DeepSeek-V4.1-Flash", what: "a decode chip", href: "/model-on-chip/studies/deepseek-v41-flash-decode-silicon" },
];

export function FreeStudy() {
  const id = useId();
  const modelRef = useRef<HTMLInputElement>(null);
  const [model, setModel] = useState("");
  const [share, setShare] = useState<string[]>(["arch"]);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [notes, setNotes] = useState("");
  const [missing, setMissing] = useState(false);
  const [copied, setCopied] = useState(false);

  const subject = ["Free study", model.trim(), company.trim()].filter(Boolean).join(" · ");
  const body = useMemo(
    () =>
      [
        "I'd like a free study of my model on its own chip.",
        "",
        `Model: ${model.trim() || "—"}`,
        `I can share: ${SHARE.filter((s) => share.includes(s.id)).map((s) => s.label.toLowerCase()).join(", ") || "—"}`,
        `Name: ${name.trim() || "—"}`,
        `Company: ${company.trim() || "—"}`,
        "",
        "Where it runs today, and the constraint that matters (power budget, latency, volume):",
        notes.trim() || "—",
      ].join("\n"),
    [model, share, name, company, notes],
  );
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  function toggle(item: string) {
    setShare((current) => (current.includes(item) ? current.filter((s) => s !== item) : [...current, item]));
  }

  function needModel() {
    if (model.trim()) return false;
    setMissing(true);
    modelRef.current?.focus();
    return true;
  }

  function send(event: FormEvent) {
    event.preventDefault();
    if (needModel()) return;
    window.location.href = mailto;
  }

  async function copy() {
    if (needModel()) return;
    try {
      await navigator.clipboard.writeText(`To: ${CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="free-study" className="section band-well free" aria-labelledby={`${id}-head`}>
      <div className="container free__grid">
        <div className="free__text">
          <p className="eyebrow">Free study</p>
          <h2 id={`${id}-head`} className="section__head">
            See your model on its own chip. Free.
          </h2>
          <p className="lead free__lead">
            Tell us the model you ship. We design the ASIC core it deserves and send back the numbers, at no cost and
            with no commitment.
          </p>
          <ol className="free__steps">
            {STEPS.map((step) => (
              <li key={step.n}>
                <span className="free__n" aria-hidden>
                  {step.n}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="free__past">
            <p className="free__past-head">Studies we have published</p>
            <ul>
              {PAST.map((study) => (
                <li key={study.href}>
                  <Link href={study.href} className="free__past-link">
                    <b>{study.model}</b>
                    <span>{study.what}</span>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <form className="form scope free__form" onSubmit={send} noValidate aria-describedby={`${id}-how`}>
          <p id={`${id}-how`} className="scope__how">
            A few lines is enough. The request opens as an email to {CONTACT_EMAIL}, ready to send.
          </p>
          <label className="field scope__group">
            <span className="field__label">Your model</span>
            <input
              ref={modelRef}
              type="text"
              className="field__input"
              placeholder="Hugging Face link, or architecture and size"
              value={model}
              aria-invalid={missing && !model.trim() ? true : undefined}
              aria-describedby={missing && !model.trim() ? `${id}-missing` : undefined}
              onChange={(e) => {
                setModel(e.target.value);
                if (e.target.value.trim()) setMissing(false);
              }}
            />
            {missing && !model.trim() && (
              <span id={`${id}-missing`} className="field__error">
                Name the model or paste a link, so we know what to design for.
              </span>
            )}
          </label>

          <fieldset className="choices scope__group">
            <legend>What you can share</legend>
            <div className="choices__row">
              {SHARE.map((item) => (
                <label key={item.id} className="choice">
                  <input type="checkbox" checked={share.includes(item.id)} onChange={() => toggle(item.id)} />
                  {item.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="form__grid scope__group">
            <label className="field">
              <span className="field__label">Name</span>
              <input type="text" autoComplete="name" className="field__input" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="field">
              <span className="field__label">Company</span>
              <input
                type="text"
                autoComplete="organization"
                className="field__input"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </label>
            <label className="field form__wide">
              <span className="field__label">Anything else (optional)</span>
              <textarea
                rows={3}
                className="field__input scope__brief free__notes"
                placeholder="Where it runs today, and the constraint that matters: power budget, latency or volume."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
          </div>

          <div className="scope__actions">
            <button type="submit" className="btn btn--accent">
              Request my free study
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </button>
            <button type="button" className="btn" onClick={copy}>
              {copied ? "Request copied" : "Copy the request"}
            </button>
          </div>
          <p className="form__note" role="status">
            {copied
              ? `Copied. Paste it into a message to ${CONTACT_EMAIL}.`
              : "Weights and data change hands only under NDA, after we reply."}
          </p>
        </form>
      </div>
    </section>
  );
}

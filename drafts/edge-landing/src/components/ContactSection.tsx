import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { BRAND } from "../lib/brand";
import { BOTTLENECKS, ORG_TYPES, submitInquiry, type Bottleneck, type Inquiry, type OrgType } from "../lib/submit";
import { Arrow, Button } from "./Button";
import { SectionHeading } from "./SectionHeading";

type Errors = Partial<Record<"name" | "email" | "orgType" | "bottleneck", string>>;

const FIELD =
  "mt-1.5 block w-full rounded-lg border border-rule-strong bg-surface px-3.5 py-2.5 text-ink placeholder:text-ink-3 transition-colors focus:border-signal focus:outline-2 focus:outline-offset-0 focus:outline-signal/25 aria-[invalid=true]:border-danger";
const LABEL = "block text-sm font-medium text-ink";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const NEXT_STEPS: Record<OrgType, string> = {
  Enterprise: "We will come back with a scoping call slot and a short questionnaire on your site, sensors and decision to automate.",
  Industrial: "We will come back with a scoping call slot and a short questionnaire on your site, sensors and decision to automate.",
  Robotics: "We will come back with a scoping call slot and questions on your platform, sensors and control loop.",
  Investor: "We will send the investor deck and a few times to walk through it with the founding team.",
};

export function ContactSection({ orgType, onOrgTypeChange }: { orgType: OrgType | ""; onOrgTypeChange: (t: OrgType | "") => void }) {
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [bottleneck, setBottleneck] = useState<Bottleneck | "">("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [sent, setSent] = useState<Inquiry | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = "Add your name.";
    if (!EMAIL_RE.test(email.trim())) e.email = "Add a valid work email.";
    if (!orgType) e.orgType = "Choose an organization type.";
    if (!bottleneck) e.bottleneck = "Choose your primary bottleneck.";
    return e;
  };

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0 || !orgType || !bottleneck) {
      const firstKey = Object.keys(e)[0];
      if (firstKey) document.getElementById(`${id}-${firstKey}`)?.focus();
      return;
    }
    const inquiry: Inquiry = { name: name.trim(), email: email.trim(), orgType, bottleneck, message: message.trim() };
    setStatus("sending");
    try {
      await submitInquiry(inquiry);
      setSent(inquiry);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const reset = () => {
    setName("");
    setEmail("");
    setBottleneck("");
    setMessage("");
    onOrgTypeChange("");
    setErrors({});
    setSent(null);
    setStatus("idle");
  };

  const err = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`${id}-${key}-err`} className="mt-1.5 text-sm text-danger">
        {errors[key]}
      </p>
    ) : null;
  const a11y = (key: keyof Errors) => ({
    id: `${id}-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${id}-${key}-err` : undefined,
  });

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative scroll-mt-20 overflow-hidden bg-canvas py-24 sm:py-28">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div>
          <SectionHeading
            id="contact-title"
            eyebrow="Start a pilot conversation"
            title="Tell us where the signal is. We'll scope the pilot."
            lead="One message is enough to start: your site, your sensors, and the decision you want made at the edge."
          />
          <dl className="mt-10 space-y-5 text-sm">
            <div>
              <dt className="font-mono text-xs uppercase tracking-[0.14em] text-ink-3">Email</dt>
              <dd className="mt-1">
                <a className="font-medium text-signal underline underline-offset-4 hover:text-signal-strong" href={`mailto:${BRAND.email}`}>
                  {BRAND.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs uppercase tracking-[0.14em] text-ink-3">What happens next</dt>
              <dd className="mt-1 text-ink-2">A reply from the engineering team, then a scoping call to agree the site, sensors and success metric.</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-rule bg-surface p-6 shadow-[0_20px_50px_-35px_rgb(15_23_42/0.35)] sm:p-8">
          {status === "sent" && sent ? (
            <div ref={doneRef} tabIndex={-1} role="status" className="outline-none">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-event-soft text-event">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-ink">Thanks, {sent.name.split(" ")[0]}. We have it.</h3>
              <p className="mt-3 leading-relaxed text-ink-2">{NEXT_STEPS[sent.orgType]}</p>
              <dl className="mt-6 grid gap-3 rounded-xl border border-rule bg-canvas p-4 font-mono text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-ink-3">Reply to</dt>
                  <dd className="mt-1 truncate text-ink">{sent.email}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">Organization</dt>
                  <dd className="mt-1 text-ink">{sent.orgType}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">Bottleneck</dt>
                  <dd className="mt-1 text-ink">{sent.bottleneck}</dd>
                </div>
              </dl>
              <Button type="button" variant="secondary" className="mt-6" onClick={reset}>
                Send another message
              </Button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={`${id}-name`} className={LABEL}>
                  Name
                </label>
                <input {...a11y("name")} type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={FIELD} />
                {err("name")}
              </div>
              <div>
                <label htmlFor={`${id}-email`} className={LABEL}>
                  Work email
                </label>
                <input
                  {...a11y("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={FIELD}
                />
                {err("email")}
              </div>
              <div>
                <label htmlFor={`${id}-orgType`} className={LABEL}>
                  Organization type
                </label>
                <select {...a11y("orgType")} value={orgType} onChange={(e) => onOrgTypeChange(e.target.value as OrgType | "")} className={FIELD}>
                  <option value="">Select…</option>
                  {ORG_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
                {err("orgType")}
              </div>
              <div>
                <label htmlFor={`${id}-bottleneck`} className={LABEL}>
                  Primary bottleneck
                </label>
                <select {...a11y("bottleneck")} value={bottleneck} onChange={(e) => setBottleneck(e.target.value as Bottleneck | "")} className={FIELD}>
                  <option value="">Select…</option>
                  {BOTTLENECKS.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
                {err("bottleneck")}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor={`${id}-message`} className={LABEL}>
                  Message <span className="font-normal text-ink-3">(optional)</span>
                </label>
                <textarea
                  id={`${id}-message`}
                  rows={5}
                  placeholder={orgType === "Investor" ? "What would you like to see in the deck?" : "Your site, sensors, and the decision you want made at the edge."}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={`${FIELD} resize-y`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                <Button type="submit" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : orgType === "Investor" ? "Request the Investor Deck" : "Start a Pilot Conversation"}
                  <Arrow />
                </Button>
                {status === "error" && (
                  <p role="alert" className="text-sm text-danger">
                    That didn't send. Try again, or write to {BRAND.email}.
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

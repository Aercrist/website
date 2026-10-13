"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Eyebrow, Shell, Ticks, h2Class } from "@/components/silicon/fx/chrome";
import { Reveal } from "@/components/silicon/fx/Reveal";
import { INTEREST_FORM, isInterestFormConfigured } from "@/lib/interest-config";
import { cn } from "@/lib/silicon/cn";

const MODEL_TYPE = [
  "Large language model",
  "Other transformer",
  "State space model",
  "Not sure",
] as const;

const WANT = [
  "Design service",
  "Design licence to protect our model",
  "Chips for deployment",
] as const;

const PRIORITY = ["Power", "Speed", "Context capacity"] as const;

const WHERE = ["Data centre", "On device", "At the edge"] as const;

const MODEL_SIZE = ["Under 1B", "1B–10B", "10B–100B", "Over 100B", "Not sure"] as const;

const VOLUME = [
  "Under 1,000",
  "1,000–10,000",
  "10,000–100,000",
  "Over 100,000",
  "Not sure",
] as const;

const WHEN = ["This quarter", "This year", "Next year", "Exploring"] as const;

const WHO_DECIDES = ["Me", "My team", "Needs approval"] as const;

const inputClass =
  "min-h-11 w-full border border-si-line bg-si-bg px-3 py-2 text-sm text-si-fg outline-none placeholder:text-si-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-si-cta";

const textareaClass = `${inputClass} min-h-24 resize-y`;

function Choice({
  legend,
  value,
  options,
  onChange,
}: {
  legend: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="border-0 p-0">
      <legend className="font-mono text-[11px] uppercase tracking-widest text-si-muted">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((option) => {
          const on = value === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={on}
              className={cn(
                "min-h-11 border px-2.5 py-1.5 text-left text-sm",
                on
                  ? "border-si-accent bg-si-bg text-si-accent"
                  : "border-si-line text-si-muted hover:text-si-fg",
              )}
              onClick={() => onChange(on ? "" : option)}
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function Check({
  name,
  value,
  checked,
  onChange,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: string;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-si-fg">
      <input
        type="checkbox"
        name={name}
        value={value}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 shrink-0 accent-si-cta"
      />
      {children}
    </label>
  );
}

export function InterestSection() {
  const thanksRef = useRef<HTMLParagraphElement>(null);
  const sourceRef = useRef<HTMLInputElement>(null);
  const [modelType, setModelType] = useState("");
  const [want, setWant] = useState("");
  const [priority, setPriority] = useState("");
  const [where, setWhere] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [modelSize, setModelSize] = useState("");
  const [hardware, setHardware] = useState("");
  const [volume, setVolume] = useState("");
  const [when, setWhen] = useState("");
  const [whoDecides, setWhoDecides] = useState("");
  const [call, setCall] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "thanks">("idle");

  useEffect(() => {
    if (status === "thanks") thanksRef.current?.focus();
  }, [status]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;
    setStatus("submitting");

    const body = new URLSearchParams();
    const put = (id: string, value: string) => {
      const trimmed = value.trim();
      if (trimmed) body.set(id, trimmed);
    };

    put(INTEREST_FORM.ENTRY_MODEL_TYPE, modelType);
    put(INTEREST_FORM.ENTRY_WANT, want);
    put(INTEREST_FORM.ENTRY_PRIORITY, priority);
    put(INTEREST_FORM.ENTRY_WHERE, where);
    put(INTEREST_FORM.ENTRY_EMAIL, email);
    put(INTEREST_FORM.ENTRY_COMPANY, company);
    put(INTEREST_FORM.ENTRY_MODEL_SIZE, modelSize);
    put(INTEREST_FORM.ENTRY_HARDWARE, hardware);
    put(INTEREST_FORM.ENTRY_VOLUME, volume);
    put(INTEREST_FORM.ENTRY_WHEN, when);
    put(INTEREST_FORM.ENTRY_WHO_DECIDES, whoDecides);
    if (call) body.set(INTEREST_FORM.ENTRY_CALL, "I'd join a 20-minute call");
    const src = new URLSearchParams(window.location.search).get("src") ?? "";
    if (sourceRef.current) sourceRef.current.value = src;
    put(INTEREST_FORM.ENTRY_SOURCE, src);

    if (isInterestFormConfigured()) {
      try {
        await fetch(INTEREST_FORM.FORM_ACTION_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
        });
      } catch {
        // Opaque no-cors responses cannot be inspected. Still show thanks.
      }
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
          <h2 className={h2Class}>Register interest.</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-5 max-w-[65ch] text-pretty text-base leading-relaxed text-si-muted">
            A few questions about what you run and what you need. Ben reads every reply.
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
            className="relative mt-10 max-w-[40rem] border border-si-line bg-white p-5 md:p-6"
            onSubmit={onSubmit}
          >
            <Ticks className="text-si-accent/70" />
            <div className="relative z-10 grid gap-8">
              <Choice
                legend="What do you run?"
                value={modelType}
                options={MODEL_TYPE}
                onChange={setModelType}
              />

              <Choice
                legend="What do you want from us?"
                value={want}
                options={WANT}
                onChange={setWant}
              />

              <Choice
                legend="What matters most?"
                value={priority}
                options={PRIORITY}
                onChange={setPriority}
              />

              <Choice
                legend="Where does it run?"
                value={where}
                options={WHERE}
                onChange={setWhere}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-si-muted">
                    Work email
                  </span>
                  <input
                    type="email"
                    name={INTEREST_FORM.ENTRY_EMAIL}
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="grid gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-si-muted">
                    Company name
                  </span>
                  <input
                    type="text"
                    name={INTEREST_FORM.ENTRY_COMPANY}
                    autoComplete="organization"
                    required
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                    className={inputClass}
                  />
                </label>
              </div>

              <details className="group border border-si-line bg-white">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-left text-si-fg hover:bg-si-bg [&::-webkit-details-marker]:hidden [&::marker]:content-none">
                  <span className="font-mono text-sm tracking-normal text-si-fg">Tell us more</span>
                  <span className="relative inline-flex size-4 shrink-0" aria-hidden>
                    <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
                    <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none" />
                  </span>
                </summary>
                <div className="grid gap-8 border-t border-si-line px-4 pt-5 pb-5">
                  <Choice
                    legend="Model size (parameters)"
                    value={modelSize}
                    options={MODEL_SIZE}
                    onChange={setModelSize}
                  />

                  <label className="grid gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-si-muted">
                      What hardware runs it today
                    </span>
                    <textarea
                      name={INTEREST_FORM.ENTRY_HARDWARE}
                      rows={3}
                      value={hardware}
                      onChange={(event) => setHardware(event.target.value)}
                      className={textareaClass}
                    />
                  </label>

                  <Choice
                    legend="Chips per year"
                    value={volume}
                    options={VOLUME}
                    onChange={setVolume}
                  />

                  <Choice
                    legend="When you need it"
                    value={when}
                    options={WHEN}
                    onChange={setWhen}
                  />

                  <Choice
                    legend="Who decides"
                    value={whoDecides}
                    options={WHO_DECIDES}
                    onChange={setWhoDecides}
                  />

                  <Check
                    name={INTEREST_FORM.ENTRY_CALL}
                    value="I'd join a 20-minute call"
                    checked={call}
                    onChange={setCall}
                  >
                    I&apos;d join a 20-minute call
                  </Check>
                </div>
              </details>

              <input
                type="hidden"
                name="source"
                ref={(el) => {
                  sourceRef.current = el;
                  if (el) {
                    el.value = new URLSearchParams(window.location.search).get("src") ?? "";
                  }
                }}
              />
              <input type="hidden" name={INTEREST_FORM.ENTRY_MODEL_TYPE} value={modelType} />
              <input type="hidden" name={INTEREST_FORM.ENTRY_WANT} value={want} />
              <input type="hidden" name={INTEREST_FORM.ENTRY_PRIORITY} value={priority} />
              <input type="hidden" name={INTEREST_FORM.ENTRY_WHERE} value={where} />
              <input type="hidden" name={INTEREST_FORM.ENTRY_MODEL_SIZE} value={modelSize} />
              <input type="hidden" name={INTEREST_FORM.ENTRY_VOLUME} value={volume} />
              <input type="hidden" name={INTEREST_FORM.ENTRY_WHEN} value={when} />
              <input type="hidden" name={INTEREST_FORM.ENTRY_WHO_DECIDES} value={whoDecides} />

              <div>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  aria-busy={status === "submitting"}
                  className="si-border-beam si-cta-glow inline-flex min-h-11 w-full items-center justify-center bg-si-cta px-5 py-2.5 text-sm font-semibold text-si-ink disabled:opacity-60"
                >
                  Register interest
                </button>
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

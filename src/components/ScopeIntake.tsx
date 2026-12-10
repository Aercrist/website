"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { CONTACT_EMAIL } from "@/lib/site-map";

/* The contact page's scoping intake: pick a track, a region and a stage, describe the workload, and the brief is
   written into an email to partners@aercrist.com (or copied, for webmail). No backend: the brief goes from the
   reader's own mail client, so nothing is lost to a form that fails quietly.

   Links can preselect: /contact?track=sensing|model|hft|investment and ?stage=free|study|build|investment. */

const TRACKS = [
  { id: "sensing", label: "Always-On Sensing & Autonomy" },
  { id: "model", label: "Model on Chip" },
  { id: "hft", label: "HFT & Deterministic Compute" },
  { id: "investment", label: "Strategic Investment / Co-Funding" },
] as const;

const REGIONS = [
  { id: "na", label: "North America" },
  { id: "eu", label: "Europe / UK" },
  { id: "apac", label: "Singapore / APAC" },
  { id: "au", label: "Australia" },
  { id: "other", label: "Other" },
] as const;

const STAGES = [
  { id: "free", label: "Free Silicon Twin of My Model" },
  { id: "study", label: "3-Month Paid Architecture & Benchmark Study" },
  { id: "build", label: "Clean-Sheet System / Silicon Build (tape-out in as little as 4 months)" },
  { id: "investment", label: "Strategic Investment" },
] as const;

type Option = { id: string; label: string };

const PROMPTS: Record<string, string> = {
  sensing: "What you need to sense, where it is installed, the power you have, and what should happen when an event occurs.",
  model: "The model (architecture, size, precision), where it runs today, and the number that hurts: joules per token, latency or cost.",
  hft: "The path (feed, venue, protocol), today's tick-to-decision latency and its tail, and what runs on it now.",
  investment: "Your fund or company, the stage you invest at, and what you would like to understand about Aercrist.",
};

function Choices({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly Option[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset className="choices scope__group">
      <legend>{legend}</legend>
      <div className="choices__row">
        {options.map((option) => (
          <label key={option.id} className="choice">
            <input type="radio" name={name} value={option.id} checked={value === option.id} onChange={() => onChange(option.id)} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const labelOf = (options: readonly Option[], id: string) => options.find((o) => o.id === id)?.label ?? "";

export function ScopeIntake() {
  const id = useId();
  const [track, setTrack] = useState("");
  const [region, setRegion] = useState("");
  const [stage, setStage] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [brief, setBrief] = useState("");
  const [copied, setCopied] = useState(false);

  // Preselect from the link that brought the reader here.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("track");
    const s = params.get("stage");
    /* eslint-disable react-hooks/set-state-in-effect -- read once from the URL after hydration */
    if (t && TRACKS.some((o) => o.id === t)) setTrack(t);
    if (s && STAGES.some((o) => o.id === s)) setStage(s);
    if (t === "investment" && !s) setStage("investment");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const subject = useMemo(() => {
    const parts = ["Scope a build", labelOf(TRACKS, track), company.trim()].filter(Boolean);
    return parts.join(" · ");
  }, [track, company]);

  const body = useMemo(() => {
    const lines = [
      `Track: ${labelOf(TRACKS, track) || "—"}`,
      `Region: ${labelOf(REGIONS, region) || "—"}`,
      `Engagement: ${labelOf(STAGES, stage) || "—"}`,
      `Name: ${name.trim() || "—"}`,
      `Company: ${company.trim() || "—"}`,
      "",
      "Workload and constraints:",
      brief.trim() || "—",
    ];
    return lines.join("\n");
  }, [track, region, stage, name, company, brief]);

  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(`To: ${CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <form className="form scope" onSubmit={(event) => event.preventDefault()} aria-describedby={`${id}-how`}>
      <p id={`${id}-how`} className="scope__how">
        Four choices and a few lines. The brief opens as an email to {CONTACT_EMAIL}, ready to send.
      </p>
      <Choices legend="Track" name={`${id}-track`} options={TRACKS} value={track} onChange={setTrack} />
      <Choices legend="Region / timezone" name={`${id}-region`} options={REGIONS} value={region} onChange={setRegion} />
      <Choices legend="Engagement stage" name={`${id}-stage`} options={STAGES} value={stage} onChange={setStage} />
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
          <span className="field__label">Workload and constraints</span>
          <textarea
            rows={5}
            className="field__input scope__brief"
            placeholder={PROMPTS[track] ?? "The workload, where it runs today, and the constraint that hurts most: power, latency, cost or schedule."}
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
          />
        </label>
      </div>
      <div className="scope__actions">
        <a href={mailto} className="btn btn--accent">
          Open the brief as an email
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" aria-hidden>
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </a>
        <button type="button" className="btn" onClick={copy}>
          {copied ? "Brief copied" : "Copy the brief"}
        </button>
      </div>
      <p className="form__note" role="status">
        {copied ? `Copied. Paste it into a message to ${CONTACT_EMAIL}.` : "Model weights, sensor data, strategies and code are exchanged only under NDA."}
      </p>
    </form>
  );
}

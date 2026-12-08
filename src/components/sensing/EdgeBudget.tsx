/* The edge budget explorer on the sensing page (src/app/sensing/page.tsx): pick the site, see how continuous raw streaming and event-driven local processing
   compare on power draw, backhaul load and response latency. Qualitative on purpose: five levels, from minimal to
   severe, each with the reason in one sentence. A native radio group; CSS :has() shows the matching panel, so it is
   server-rendered, works without script, and every panel's words are in the page. */

type Level = 1 | 2 | 3 | 4 | 5;
type Metric = { name: string; raw: Level; edge: Level; why: string };
type Site = { id: string; label: string; line: string; examples: string; metrics: Metric[] };

const LEVELS: Record<Level, string> = { 1: "Minimal", 2: "Low", 3: "Moderate", 4: "High", 5: "Severe" };

const SITES: Site[] = [
  {
    id: "offgrid",
    label: "Battery / solar off-grid",
    line: "Every milliwatt decides how long the node runs between visits.",
    examples: "Pipeline corridors, remote pumps, grid and environmental assets",
    metrics: [
      { name: "Power draw", raw: 5, edge: 1, why: "Raw streaming runs the encoder and radio around the clock. An event-driven node sleeps until its sentinel sees change." },
      { name: "Backhaul load", raw: 4, edge: 1, why: "A continuous feed over cellular or satellite, against a few bytes per event." },
      { name: "Response latency", raw: 3, edge: 1, why: "Raw data waits on the round trip to the cloud. The edge decides on the device." },
    ],
  },
  {
    id: "remote",
    label: "Bandwidth-constrained remote",
    line: "The link is narrow, shared or intermittent, and the decision can't wait for it.",
    examples: "Mines, ports, rail corridors, offshore and rural sites",
    metrics: [
      { name: "Power draw", raw: 4, edge: 1, why: "Buffering and retrying a stream the link can't carry spends energy for nothing." },
      { name: "Backhaul load", raw: 5, edge: 1, why: "Raw video and audio overrun the link. Compact events fit through it with room to spare." },
      { name: "Response latency", raw: 5, edge: 1, why: "Queued frames arrive late or not at all. Local inference keeps acting when the link drops." },
    ],
  },
  {
    id: "motion",
    label: "High-speed dynamic motion",
    line: "Things move fast, and the control loop has to keep up with them.",
    examples: "Autonomous robots and vehicles, sorting lines, rotating machinery",
    metrics: [
      { name: "Power draw", raw: 4, edge: 2, why: "More motion means more events, and the pipeline still spends only on what moved, never on whole frames." },
      { name: "Backhaul load", raw: 5, edge: 2, why: "High frame rates multiply the raw stream. Events grow with activity and stay a small fraction of it." },
      { name: "Response latency", raw: 5, edge: 1, why: "Frame-bound capture plus the network, against change detected as it happens and acted on locally." },
    ],
  },
];

function Meter({ level, kind }: { level: Level; kind: "raw" | "edge" }) {
  return (
    <div className={`budget__meter budget__meter--${kind}`}>
      <span className="budget__who">{kind === "raw" ? "Raw streaming" : "Event-driven edge"}</span>
      <span className="budget__bars" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <i key={i} data-on={i <= level || undefined} />
        ))}
      </span>
      <span className="budget__level">{LEVELS[level]}</span>
    </div>
  );
}

export function EdgeBudget() {
  return (
    <div className="budget">
      <fieldset className="choices budget__picker">
        <legend className="sr-only">Your site</legend>
        <div className="choices__row">
          {SITES.map((site, i) => (
            <label key={site.id} className="choice">
              <input type="radio" name="edge-budget" value={site.id} defaultChecked={i === 0} />
              {site.label}
            </label>
          ))}
        </div>
      </fieldset>

      {SITES.map((site) => (
        <div key={site.id} className="budget__panel" data-site={site.id}>
          <div className="budget__intro">
            <p className="budget__line">{site.line}</p>
            <p className="budget__examples">
              <span>Typical sites</span>
              {site.examples}
            </p>
            <p className="budget__key">
              <span className="budget__key-raw">Continuous raw streaming</span>
              <span className="budget__key-edge">Event-driven local processing</span>
            </p>
          </div>
          <dl className="budget__metrics">
            {site.metrics.map((m) => (
              <div key={m.name}>
                <dt>{m.name}</dt>
                <dd>
                  <Meter level={m.raw} kind="raw" />
                  <Meter level={m.edge} kind="edge" />
                  <p>{m.why}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

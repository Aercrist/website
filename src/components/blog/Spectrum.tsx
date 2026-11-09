"use client";

import { PauseScope } from "@/components/silicon/fx/PauseScope";
import { Ticks } from "@/components/silicon/fx/chrome";
import { spotMove } from "@/components/silicon/fx/spot";
import { cn } from "@/lib/silicon/cn";

/* The specialisation spectrum: five stops from hardware that runs anything to silicon built
   around one model. Each stop states what is gained, what is given up and the evidence. */

const STOPS: { title: string; eg: string; gain: string; trade: string; proof: string }[] = [
  {
    title: "General-purpose GPU",
    eg: "Nvidia Blackwell and Rubin",
    gain: "One machine for every model, and every model that comes next.",
    trade: "You power hardware your model never uses.",
    proof: "About 2.1 kW provisioned for each GB300 GPU, in SemiAnalysis's planning figures.",
  },
  {
    title: "Workload-specific accelerator",
    eg: "TPU, Trainium, Maia",
    gain: "Performance per watt, by building for machine learning alone.",
    trade: "It only does machine learning.",
    proof: "The first TPU delivered 30x the performance per watt of the GPUs of its day.",
  },
  {
    title: "Role-specific system",
    eg: "TPU 8t, 8i, 8tx, 8i Max",
    gain: "Cost per token, latency and density, tuned for one job.",
    trade: "One role for each system.",
    proof: "TPU 8i: 80% better inference performance per dollar than the generation before.",
  },
  {
    title: "Architecture-specific silicon",
    eg: "Etched",
    gain: "Everything a general design spends on architectures you do not run.",
    trade: "A new architecture needs new silicon.",
    proof: "Etched raised $700M at a $21B valuation in August. Jane Street led the round and took its first rack.",
  },
  {
    title: "Model-specific silicon",
    eg: "Taalas HC1",
    gain: "The shortest path there is between a model's weights and its compute.",
    trade: "It serves the model it was built around.",
    proof: "Taalas reports 17,000 tokens a second per user on Llama 3.1 8B. AMD agreed to buy the company in August.",
  },
];

export function Spectrum() {
  return (
    <PauseScope>
      <div className="post-axis" aria-hidden>
        <span className="post-eyebrow">More flexible</span>
        <span className="post-axis__rail">
          <span className="post-axis__comet si-anim" />
        </span>
        <span className="post-eyebrow">More efficient</span>
      </div>
      <ol className="post-stops">
        {STOPS.map((stop, index) => {
          const end = index === STOPS.length - 1;
          return (
            <li key={stop.title} className="min-w-0">
              <article
                className={cn("post-stop si-spotlight", end && "post-stop--end si-border-beam si-cta-glow")}
                onPointerMove={spotMove}
              >
                <Ticks />
                <span className="si-spot" aria-hidden />
                <div className="post-stop__body">
                  <p className="post-eyebrow post-stop__step">{String(index + 1).padStart(2, "0")}</p>
                  <h3>{stop.title}</h3>
                  <p className="post-stop__eg">{stop.eg}</p>
                  <dl>
                    <div>
                      <dt>You gain</dt>
                      <dd>{stop.gain}</dd>
                    </div>
                    <div>
                      <dt>You give up</dt>
                      <dd>{stop.trade}</dd>
                    </div>
                    <div>
                      <dt>Evidence</dt>
                      <dd>{stop.proof}</dd>
                    </div>
                  </dl>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </PauseScope>
  );
}

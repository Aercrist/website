# Plan: custom silicon for Ternary Bonsai 2.5 27B (Aercrist study #3)

## Context

- Tweet = PrismML link post for **Ternary Bonsai 2.5 27B**, released 2026-11-24. Apache-2.0. Weights on Hugging Face.
- Aercrist already ran this play twice: Inkling 2 Small (`Aercrist/inkling2-core-study`) and DeepSeek-V4.1-Flash (`Aercrist/dsv41-accel-study`). Same house method here. One tier deeper: several RTL blocks, all through place-and-route.
- Your calls: map edge + datacenter, deep-dive the winner. AI agents do hands-on work, you direct and review. Blog post on aercrist.com + public repo under github.com/Aercrist. Depth = model + RTL blocks + layout.
- Outcome: repo where one command regenerates every number, and a post in the shape of the last two.
- "Not AI generated" = work nobody can wave away: traceable numbers, real artefacts, dead ends shown, your voice on top. Rules in section 7.

## 1. The model (read from whitepapers, `config.json`, GGUF listing)

| Fact | Value |
|---|---|
| Base | Qwen3.8-27B. Hidden 5120. 64 blocks = 16 x [3 Gated DeltaNet linear-attention + 1 full attention] |
| Full attention | 24 heads, 4 KV heads, head dim 256. 16 layers only keep a KV cache |
| Linear attention | 16 key heads x 128, 48 value heads x 128, conv kernel 4, recurrent state in FP32 |
| MLP | SwiGLU, 17,408 wide |
| Vocab / context | 248,320 (embedding and head untied) / 262,144 tokens |
| Weights | Ternary {-1,0,+1}, one FP16 scale per 128 weights. Embeddings and LM head ternary too |
| Kept full precision | 26,238,464 params (0.0976%): DeltaNet state path, norms |
| Rotation | Each projection input needs sign flip + blockwise Walsh-Hadamard transform, block 1024. 401 rotated tensors. Only 3 sign vectors, keyed by input width (5120, 6144, 17408), so projections that share an input share one transform: 4 per block |
| Packings | PTQ1_0: 28 bytes per 128 weights (24 bytes at 5 trits/byte, 2 bytes at 4 trits/byte, FP16 scale), 5,993,834,848 B. PQ2_0: 34 bytes per 128 (2-bit codes), 7,253,354,848 B. Q2_0 runs on stock llama.cpp |
| Draft head | MTP head in every GGUF, +238,984,096 B. Drafts ~3 tokens, model verifies in one pass |
| Published speed | H100 186 tok/s plain, ~291 with MTP. M5 Pro 30. Galaxy S26 Ultra NPU 6-9 |
| Published energy | RTX 5090 0.582 mWh/token = 2.1 J/token (Bonsai 2 build, board power) |
| Siblings, same format | Ternary Bonsai 2 2B / 4B / 9B |

Pin: HF revision `f71afa90d5f8`, llama.cpp fork release `prism-b12178-03ec600`.

## 2. What the numbers force (my sums from the config, arithmetic re-run)

Check on the sums: block params come to 24.353B (PrismML says 24.35B). Full-precision count comes to 26,238,464, exact match to PrismML Table 2. Hardware constants below are not sourced yet; WP4 sources them.

| Quantity per decoded token | Value | So what |
|---|---|---|
| Ternary add/sub | 25.6B | Main arithmetic. No multipliers |
| Scale multiplies | 200M | Biggest real-multiply count at short context |
| Weight bytes streamed | 5.64 GB at 1.76 bpw | Speed ceiling = memory bandwidth / 5.64 GB. 68 GB/s phone DRAM -> 12 tok/s. 8 TB/s HBM -> 1,419 |
| H100 today | 186 tok/s = 1.05 TB/s | H100 SXM is rated 3.35 TB/s. Uses about one third. GPU waits on something else |
| KV cache bytes | 65,536 x context | Passes weight traffic at 86K context. With 4-bit KV: never (306K) |
| Attention multiply-adds | 196,608 x context | Equals ternary op count at 130K. Costlier per op, so energy crosses much sooner |
| DeltaNet state | 37.7M values (48 layers x 48 heads x 128 x 128), 151 MB FP32 per user | Fixed size. Read and written every token, about 4 passes of real multiplies. No published chip handles it |
| All weights on die, reloadable | 47.4 Gbit | About 1,250-2,150 mm2 of SRAM (my density guess). Few dies. Inkling needed 521 |
| All weights on die, fixed | 5.8 GB | At TOM's reported 15 MB/mm2 (7 nm, ROM built as logic): about 390 mm2. One die. So reloadability costs roughly 5x the memory area. Depends on zero fraction: measure it |

Thesis to test, not to assume: ternary makes weights-on-die cheap. What stays expensive is the non-ternary part.

## 3. Questions

1. Where does GPU time go at one user? (H100 at one third of ceiling.)
2. Where should weights live: LPDDR, HBM, on-die SRAM, ROM, metal?
3. After ternary, what is left? Scales, attention over KV, DeltaNet state, Hadamard. At what context does it take over?
4. Reloadable against fixed weights: what does reloadability cost for ternary? (Inkling: fixed weight saved 13% of multiplier area.)
5. How few bits do activations, state and KV need before output drifts?
6. Money and energy: $/M tokens, tokens/J, break-even volume. Edge: joules per answer.

## 4. Prior art to stand against (arXiv IDs resolved; numbers still need the citation audit)

- **TOM** 2602.20662: ternary ROM + SRAM adapters, BitNet-2B, 7 nm, 56.9 mm2, 3,306 tok/s, 5.33 W gated (25.8 W ungated), 500 MHz, FP8 activations. Closest design. Its whole-chip numbers are post-synthesis; only ROM modules were routed; no code released. Publishes enough constants to rebuild it.
- **HNLPU** 2508.16151: weights in metal, gpt-oss 120B, 5 nm, 13,232 mm2, 249,960 tok/s. Method bar (full post-layout).
- **Taalas HC1**: hard-wired Llama 3.1 8B, silicon. **Exstill** 2611.18859: 5 nm, weights + KV on die, 1.7B.
- **SPARTA** 2610.34824 (HPCA 2027): ternary + bit-serial attention, long context, edge. **BitROM**, **Slim-Llama**, **Ankhdjet** 2608.26206.
- Gap: no public study of a 27B-class ternary model on a chip. None handles hybrid linear/full attention, the draft head, or 262K context. No PrismML silicon statement found.

## 5. Work packages

Each: do -> output -> gate. Agents build. Fresh agents check. You decide at gates.

**WP0 Setup**
- You: create empty private repo `Aercrist/bonsai27-core-study` (name is a suggestion). Agents cannot create org repos from here.
- Attach: both old study repos (read), new repo (push), `PrismML-Eng/llama.cpp`, `PrismML-Eng/Bonsai-demo`, `The-OpenROAD-Project/OpenROAD-flow-scripts` (read).
- Copy skeleton from `dsv41-accel-study`; copy post export, prediction format, review-log format and 7 nm place-and-route recipe from `inkling2-core-study`.
- `tools/bootstrap.sh`: apt `verilator yosys iverilog`; pip `cocotb gguf scalesim`; OpenROAD by the Inkling recipe, fallback `dockerd` + `openroad/orfs` image, fallback conda. Smoke test: route a 16-bit adder on ASAP7. Write tool versions to `results/env.json`.
- Machine today: 4 CPU, 15 GB RAM, 60 GB disk, no chip tools installed, Docker daemon off. HF downloads work. Container is throwaway: push often.
- Gate: smoke test green.

**WP1 Workload from code and headers** -> `docs/01_workload.md`
- `tools/fetch_gguf_manifest.py`: range-read GGUF headers (no 6 GB download) for all 2.5 files and the 2B/4B/9B siblings.
- Read kernels in the fork and upstream PRs #29600, #27779, #29672: trit packing, where scales apply, which projections share one Hadamard pass, DeltaNet recurrence, draft/verify flow, KV layout, 4-bit KV (fork issue #54), sampler.
- Second source for the format: public contract in `ggml-org/llama.cpp` issue #29058 (block layouts, `prism.hadamard.*` keys, order permute -> signs -> Hadamard -> weight, inverse on embedding rows). Third: independent CPU implementation in `ikawrakow/ik_llama.cpp` (PR #2550). Three runtimes agreeing beats one.
- New op builder in `sim/workload.py` for hybrid attention. Ops typed by arithmetic class. Bytes typed by store (weights, scales, KV, state).
- Tests that reproduce PrismML: 24.35B / 2.54B split, 26,238,464, file sizes to the byte, 1.76 and 2.16 bpw, 64 KiB/token, draft head size.
- Measure real weights: zero fraction per tensor, scale spread, +1/-1 counts per row.
- Measure a CPU run: activation range per site, attention sparsity against context, state range, draft acceptance by prompt type. Prompt set committed.

**WP2 Numerics** -> `docs/02_numerics.md`
- Reference: fork llama.cpp on CPU. Float NumPy rebuild must match it at PrismML's own bar: mean KL <= 3.6e-4, same top token >= 99.3%, over 1,000+ positions.
- Fixed-point model: sweep activation, accumulator, scale, state and KV widths, and lookup-table sizes. Keep the smallest that stays inside the bar. Report the failures too.
- Volume on the 2B sibling. Spot check on 27B (slow on 4 CPUs, feasible).
- Fixed-point model becomes the oracle for RTL.

**WP3 Predictions** -> `docs/predictions.md`, committed before any simulator result
- 30+ numbers with ranges. Scored later. Each miss gets a reason. (Inkling: 36 written, 21 inside.)
- Seeds: H100 uses ~1/3 of HBM ceiling. HBM-fed chip <= 1,419 tok/s plain. On-die SRAM fits in under 10 dies. Fixed ROM 4-7x denser than SRAM for these weights. Fixed lane under 3x smaller than reloadable lane. Attention energy passes ternary energy at 8K-15K context. Activations need 10-12 bits. Draft head gains over 2x on HBM-fed chips, under 1.2x with weights on die. LPDDR-fed edge chip loses to M5 Pro on speed.
- Gate (you): read them, add your own guesses.

**WP4 Simulator, calibration, replication, map** -> `docs/03_map.md`
- Port `sim/engine.py`. Platforms differ only in YAML constants. Shared physics equal on both sides.
- GPU model: fit to PrismML's ~30 published points (9 devices x 2 packings x decode/prefill, plus mWh/token). Leave-one-device-out error. Must explain why PQ2_0 beats PTQ1_0 on some GPUs and loses on others.
- Add "best software on same GPU" row. Chip is compared with that, not only with today's runtime.
- Replication gate: rebuild TOM on BitNet-2B and one edge chip (VitaLLM or TeLLMe v2) from their papers. Land within a stated tolerance or say why not. Only then predict new things.
- Platforms: E1 ternary NPU + LPDDR. E2 edge, weights in on-die ROM. D1 reloadable weights in HBM. D2 reloadable weights in on-die SRAM. D3 fixed weights in ROM/metal, shared datapath. D4 fully spatial bit-serial hard-wired.
- Sweeps: context 1K-262K, users, draft off/on and length, KV bits, node, 1.6-bit against 2-bit packing, ladder 2B/4B/9B/27B.
- Outputs: ceiling by store, energy per token by op class, context crossover, speed against tokens/J against area.
- **Gate A (you): pick the deep dive.** Proposed rule: widest margin over best-software GPU at the 5th percentile. Tie goes to reloadable.

**WP5 RTL** -> `rtl/`, `docs/04_blocks.md` (B1-B3 serve every platform; start before Gate A)
- SystemVerilog generated from the model config. Checked bit for bit against the WP2 oracle with real weights and real activations. Verilator + cocotb, Icarus fallback. Count vectors and mismatches.
- B1 ternary lane: trit unpack (base-3 byte -> 5 trits, against plain 2-bit), add/sub tree over 128, scale multiply. Variants: reloadable / fixed, bit-parallel / bit-serial.
- B2 sign flip + Hadamard-1024, shared by all projections on one input. Formal equivalence on small sizes (SymbiYosys).
- B3 one DeltaNet head: state decay, update, readout.
- B4 attention lane with 4-bit KV + softmax.
- B5 top-k/top-p sampler over 248,320 logits (optional).

**WP6 Layout** -> `flow/`, `docs/05_layout.md`
- Every block through OpenROAD-flow-scripts on ASAP7. Post-route area, clock, power. Power from OpenSTA with switching activity from the real-activation run.
- Anchor: B1 on a real-silicon open kit (IHP SG13G2). 2 nm what-if on GT2N, labelled projection.
- Experiments that matter: reloadable against fixed lane. Bit-serial against parallel. Cost of the 1.6-bit unpack that slows GPUs. Hadamard cost per projection. DeltaNet cell. 4-bit against 16-bit KV lane.
- Memories modelled, not routed: SRAM from published macro densities, cross-checked with CACTI. ROM from a hand model calibrated on TOM, BitROM, Ankhdjet, OpenROM. Ranges go into Monte Carlo.
- Feed measured numbers back into `configs/hw`. Rerun the map. Report what moved.
- Whole chip: analytical floorplan. Tile counts, memory, routing overhead, HBM shoreline, die count under reticle limit.

**WP7 Money, energy, uncertainty** -> `docs/06_economics.md`
- Reuse `sim/cost.py`, `sim/energy.py`: yield, wafer price, design cost, volume, packaging. Owned basis on both sides. Prefill pool counted. GPU price and power as ranges.
- Edge: joules per 1,000-token answer, tokens per Wh, against M5 Pro and the phone NPU.
- Reload story: Bonsai 2 -> 2.5 kept shape and format, shipped new weights and a draft head, 68 days apart. Cost of a respin per release against a reload.
- Joint Monte Carlo, ranges centred on base values, 5th-95th percentile. Tornado. List of what would flip the conclusion.

**WP8 Review** -> `docs/reviews/`, `docs/07_limitations.md`
- Two rounds. Fresh-context reviewer told to find what experts would attack. Fix or rebut each point. Log stays in the repo.
- Mechanical audits by separate agents: citations (re-fetch every source, store quote and location in `docs/sources.md`). Number trace (every published number maps to a results JSON key). Same physics on both sides. Units. Labels (measured / simulated RTL / post-route / modeled / projected).
- Gate (you): rule on disputed points. Recommended: one human chip designer reads `03` and `05`. Optional: send PrismML the draft for a fact check and ask for a kernel profile and a power reading.

**WP9 Write-up**
- Repo README and docs rendered from results by `experiments/render_docs.py`. Edit templates only.
- `tools/export_site_post.py` writes `data.ts`. Post page in the shape of the last two: hero, four stats each tagged with its evidence class, result, baseline, design, silicon, economics, "We tried to prove it wrong", "Everything is open", notes.
- Notes say: independent, not affiliated with PrismML or the Qwen team, modeled, no chip exists, commit link.

**WP10 Release**
- Clean-room rerun: fresh agent, fresh container, clone, `make all`, results match.
- Repo public, commit pinned in `data.ts`, site build and lint green, post and share card checked in a browser.

Order: WP0 -> WP1 -> (WP2 with WP4 skeleton) -> WP3 before WP4 results -> WP5 -> WP6 -> WP7 -> WP8 -> WP9 -> WP10. Value comes early: WP1-4 alone make a publishable map. If layout slips, ship what passed and say so in the status line, as `dsv41` did.

Effort (my guess, not measured): 10-14 agent sessions. Aim to post while Bonsai 2.5 is still news.

Out of scope: vision tower, tape-out, full-chip place-and-route, thermal and package detail, serving scheduler.

## 6. Reuse

From `Aercrist/dsv41-accel-study` (public, read):
- `sim/modelspec.py`, `sim/workload.py` (needs new op builder), `sim/engine.py`, `sim/calibrate.py`, `sim/prefill.py`, `sim/energy.py`, `sim/cost.py`
- `experiments/run_all.py`, `experiments/render_docs.py` + `docs/templates/*.j2`, `experiments/platforms.py`, `monte_carlo()` in `experiments/decode_experiments.py`
- `configs/hw/*.yaml` with `extends:`, `docs/sources.md` keying, `tests/` invariants, `Makefile` targets `reproduce / test / rtl / clean / all`
- `rtl/check_router.py` pattern (gen golden, run, check), `tools/fetch_checkpoint_manifest.py`, `tools/model_vs_nsys.py`

From `Aercrist/inkling2-core-study` (private; not read yet, facts from its post):
- `tools/export_site_post.py`, config-driven RTL generator, 7 nm place-and-route flow, prediction list, review logs

Site repo `benblaine/aercrist`, branch `claude/stoic-mccarthy-4z2683`:
- Copy `src/app/blog/inkling-2-small-on-purpose-built-silicon/{page.tsx,data.ts,opengraph-image.tsx,twitter-image.tsx}`
- Add row at top of `src/app/blog/posts.ts` (feeds `/blog` and home). Add row to `src/app/sitemap.ts`. Add study repo row in `src/app/page.tsx`. Third study link in `src/components/home/Story.tsx` if wanted.
- Figures already in `src/components/blog/figures.tsx`: `Bars`, `LogDots` (good for 6 to 10,000+ tok/s), `Photos` (layout shots), `Legend`. Add nothing new unless a figure needs it.
- Prose rules as in commit `d3ad1bc` (ASD-STE100).

## 7. Rules so it does not read as machine output

| Tell | Rule | Check |
|---|---|---|
| Numbers from nowhere | No number typed by hand. JSON -> template -> page | Number-trace audit |
| Sources not read | Every source fetched. Quote + table or page stored. Constants keyed to it | Citation audit re-fetches all |
| Too clean | Predictions first. Misses listed with reasons. Review log shows what changed. Negative results stay | Prediction commit older than result commits |
| Generic claims | Each claim names mechanism, number, condition (context, users, node) | Reviewer flags any paragraph without one |
| Soft baseline | Best software on same GPU. Same physics both sides | Same-physics audit |
| No real thing | RTL runs. Layouts exist with screenshots. Power from real activity. Tool versions logged | `make all` in clean container |
| Generated-looking repo | Small commits, one finding each. No dead scaffolding. Comments only where code is not obvious. No emoji, no boilerplate README. Tests assert physics | Fresh agent lints repo, you skim |
| Machine prose | STE100. Short sentences. No em-dash, no "not X but Y", no rhythm triplets, no praise words (robust, seamless, comprehensive, novel). One number or mechanism per paragraph | Read aloud. Diff against the two old posts for voice |
| Overclaim | Every number carries its evidence class. "No chip exists." | Label audit |
| Nobody home | You write the lead, the pull quotes and "what we got wrong". You can answer ten hard questions cold | Hard-questions drill before release |

- One surprise stated plainly, as Inkling did ("We predicted the opposite").
- Keep `docs/log.md`: dated, append-only, failures included. Feeds the method section.
- Honest words only. Modeled is never "measured". A review by a fresh agent is "an independent review pass", not an expert sign-off, unless a human expert did it.
- No paraphrase tools, no detector games. Checks carry the trust.
- Hard-questions drill, ten questions you answer without notes: Why not just HBM? Why one user? Why trust power from a predictive 7 nm kit? How do you know the fixed-point chip runs the same model? What happens at 262K context? What happens when Bonsai 3 ships? Who tapes out for one model? What is the design cost and break-even? How is this different from TOM and Taalas? What did you get wrong?

## 8. Who does what

| Role | Job |
|---|---|
| Lead agent | Owns repo state, order of work, `docs/log.md` |
| Builder agents | One work package each |
| Verifier (fresh) | Reruns from clean clone |
| Reviewers (fresh, two rounds) | See repo only, not the lead's reasoning |
| Auditors | Citation, number trace, physics, units, labels |
| You | Gates: plan, predictions, Gate A, block results, disputed review points, final prose, publish |

This plan stays private (default: `docs/studies/bonsai27-plan.md` in the private site repo). Public repo carries protocol and predictions only.

Hand-over notes: `inkling2-core-study` is now read and the design-critic pass is in. See section 12.

## 9. Verification

- `make test`: byte conservation, PrismML totals reproduced, monotonic in bandwidth, calibration reproduces published points, TOM replication inside tolerance.
- `make rtl`: every block, vectors and mismatches printed, zero mismatches.
- `make layout`: flow reports parsed into `results/layout_*.json`.
- `make reproduce` then `make all` from a clean clone in a fresh container.
- Site: `npm run lint`, `npm run build`, open post and share card in a browser, script checks page numbers against `data.ts` against results JSON.
- Audits green. Review rounds closed. Hard-questions drill done.

## 10. Risks

- OpenROAD install in this container. Fix: Inkling recipe first, smoke test on day one.
- 27B slow on 4 CPUs. Fix: 2B sibling for volume, 27B for spot checks.
- Fork kernel detail unclear. Fix: second source = MLX loader + upstream PRs. Mark what stays an assumption.
- GPU fit underdetermined. Fix: leave-one-device-out, ask PrismML and community for one profile.
- ROM and SRAM density constants weak, ASAP7 is predictive. Fix: ranges, TOM replication, real-kit anchor, never call it silicon.
- Model moves again before publish. Fix: pinned revisions. A new release helps the reload argument.

## 11. Sources read for this plan

Model
- Post: https://x.com/prismml/status/2125310778630967616
- Announcement: https://prismml.com/news/bonsai-2-5-27b
- Bonsai 2.5 whitepaper: https://github.com/PrismML-Eng/Bonsai-demo/blob/main/bonsai-2-5-27b-whitepaper.pdf
- Bonsai 2 whitepaper (format, rotation, energy table): https://github.com/PrismML-Eng/Bonsai-demo/blob/main/bonsai-2-27b-whitepaper.pdf
- Weights: https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF
- Base config: https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/config.json
- Format contract: https://github.com/ggml-org/llama.cpp/issues/29058
- Demo repo docs (`MODEL-FORMATS.md`, `KV-CACHE.md`, `SPECULATIVE.md`): https://github.com/PrismML-Eng/Bonsai-demo

Prior art (IDs resolved; numbers go through the citation audit before use)
- TOM https://arxiv.org/abs/2602.20662 · HNLPU https://arxiv.org/abs/2508.16151 · Exstill https://arxiv.org/abs/2611.18859
- SPARTA https://arxiv.org/abs/2610.34824 · Ankhdjet https://arxiv.org/abs/2608.26206 · BitROM https://arxiv.org/abs/2509.08542
- VitaLLM https://arxiv.org/abs/2604.27396 · TeLLMe v2 https://arxiv.org/abs/2510.15926 · Taalas https://taalas.com/the-path-to-ubiquitous-ai/

House method
- https://github.com/Aercrist/dsv41-accel-study (README, `docs/05_limitations.md`, `docs/06_simulator.md`)
- Site posts: `src/app/blog/deepseek-v41-flash-decode-silicon/`, `src/app/blog/inkling-2-small-on-purpose-built-silicon/`

Tools (status checked 2026-11-24; a scout agent did the checking, re-verify on install)
- OpenROAD-flow-scripts (image `openroad/orfs`), ASAP7, IHP SG13G2, GT2N, OpenSTA, Verilator, cocotb, Icarus, SymbiYosys, sv-elab (was yosys-slang)
- Ramulator 2.1 for DRAM and HBM. CACTI 7 for SRAM (tables stop near 22 nm). SCALE-Sim v3 as cross-check, as in `dsv41`.
- No open tool models DeltaNet state, the Hadamard unit, the draft head, or GB-scale ROM. Those are built by hand.

## 12. Changes after the design-critic pass (2026-11-24)

A fresh agent attacked the plan after approval. These points override the text above.

Sums corrected
- Weight bytes per token: 5.60 GB, not 5.64. A PTQ1_0 block is exactly 28 bytes per 128 weights (1.75 bpw). Add 0.105 GB of full-precision tensors.
- 25.6B add/sub is an upper bound. Zero trits need no add.
- With the draft head on, adds per emitted token go up (one verify pass covers about 4 positions for about 2 tokens). Weight bytes per token go down (one stream serves the pass).
- The draft head is 4-bit (Q4_0, about 425M params), not ternary and not rotated: about 425M 4-bit multiplies per draft step. Real multipliers are needed from the start. (Critic read this from the GGUF header; WP1 confirms.)
- Attention energy passes ternary energy at about 6.5K-13K context (was 8K-15K).
- State plus KV traffic equals weight traffic near 81K context (was 86K for KV alone).
- Reloadable SRAM: about 8 dies at the Inkling study's density. "Under 10", not "a few".
- Hadamard does not sit on a critical path (it pipelines). Its risks are wiring and bit growth.

Design changes (flagged: these change work packages)
- WP4 starts with a batched GPU baseline. One user alone is a strawman for datacenter. Compare at the speed promised to each user, as Inkling did. A bandwidth-only GPU model cannot fit: H100, H200 and B200 sit at 31%, 22% and 13% of their ceilings.
- New platform D5: reloadable weights in DRAM bonded on the logic die.
- New axis: where per-user state lives (DeltaNet state and KV). It cannot be hard-wired.
- E1 (LPDDR), D2 (on-die SRAM) and D4 (fully spatial) are expected to lose. They stay in the map as rows, so the map shows why.
- RTL minimal set: (1) ternary lane, fixed and reloadable, in a size series of 128 / 8K / 64K weights; (2) DeltaNet head at 16/20/24/32-bit state; (3) one multiplier at 16x4 and 16x16 bits; then the Hadamard unit. Attention lane only if the deep dive is long-context. Bit-serial variants and the sampler are dropped.
- Critic's proposed deep-dive pair: D3 and its reloadable twin D1. They share every block except the weight source, so the pair isolates what fixed weights buy. The decision stays at Gate A.
- WP2 adds a long-trace test: fixed-point DeltaNet alone over 50K tokens. Recurrent error accumulates, and the short-context KL bar does not catch it.
- WP7 adds model half-life (68 days from Bonsai 2 to 2.5) as a Monte Carlo input.
- More prediction seeds: zero trits 33-46%; tokens per verify pass 1.9-2.4; DeltaNet state needs 20-24 bits; lane energy after routing 30-80 fJ per weight-op reloadable, 10-30 fixed; margin over batched GPU at 100K context at most 3x.

Tooling changes
- No cocotb. The house flow is a Verilator C++ harness, Icarus as second simulator, and a NumPy compare. (cocotb 2.x also needs a newer Verilator than apt ships.)
- OpenROAD = the `openroad/orfs` Docker image with `dockerd` started by hand, as in the Inkling study.
- Do not copy `presets/llama.cpp/mtp-cuda.json` from the Hugging Face repo. It is marked "do not redistribute".
- Never unpack the whole model to float (27 GB). Stream per tensor.
- The new repo starts from the Inkling framework, not from `dsv41`: `sim/ops.py`, `sim/models/base.py`, both engines, `experiments/` scaffolding, `data/preregistration.yaml` with its hash, `data/reviews.yaml`, `CLAIMS.md`, `docs/decisions.md`, `docs/napkin.md`.
- `inkling2-core-study` is now read. Its `.gitignore` already keeps `BRIEF.md` and `NOTES.md` private. A copy of this plan sits in the new repo as `BRIEF.md`, never committed.

## 13. Status log

### 2026-11-24, session 1 (lead agent)

Done and pushed to `Aercrist/bonsai27-core-study`, branch `main` (commits authored as Aercrist, no trailer lines, by the owner's choice):

- WP0. Repos attached. `tools/bootstrap.sh` installs Verilator 5.020, Icarus 12.0, Yosys 0.33 from apt, starts `dockerd` and pulls `openroad/orfs`. Smoke test: the stock `gcd` design routed on ASAP7 in 53 s.
- WP1. `tools/fetch_gguf_manifest.py` (headers by range request), manifests of 17 files pinned in `data/models.yaml`, `sim/models/bonsai.py`, `experiments/workload.py`: 26 of 27 published figures reproduce; the miss is the vision tower (0.46B in the file, 0.47B published). `tools/weight_stats.py` + `experiments/weights.py`: all 26.87B weights counted. `tools/check_published.py`: 34/34 table rows and 29/29 figures of `data/published.yaml` found in the PDFs. `docs/01_workload.md`, `docs/sources.md`.
- WP3. `data/preregistration.yaml`: 43 predictions, hash-locked at commit `4144df5`, before the 27B weights were counted. Scored so far: P01 inside, P02 inside, P03 below.

Findings so far (all in `docs/01_workload.md`):

- 25.6B weight terms and 5.70 GB read per token. H100 at 186 tok/s uses 1.06 of its 3.35 TB/s.
- 97.2% of groups hold exactly 42 zeros, none holds more: a group is 86 additions. Signs are fair coins. Entropy 1.585 bits per weight.
- Scales in one output row differ by less than 2^0.62 in 95% of rows.
- PrismML's 5.93 GB for PTQ1_0 counts the full-precision tensors at BF16; the file stores F32 and is 5.99 GB.
- Bonsai 2 to 2.5: same names and shapes; `ssm_alpha` and `ssm_beta` went from BF16 to F32 (47,185,920 bytes, the whole file difference).
- The draft head is a 65th block, full attention, Q4_0, 424.7M parameters.

Private notes: `docs/studies/bonsai27-kernel-notes.md` (reading of the fork's kernels, unverified until WP2 matches the runtime).

State that does not survive a new container (rebuild as needed):

- Weights: `Ternary-Bonsai-2.5-27B-PTQ1_0-mtp.gguf` (6.23 GB) and `Ternary-Bonsai-2-2B-PTQ1_0.gguf`, downloaded to `/home/user/scratch/bonsai/models/` with `curl -L` from the pinned revisions in `data/models.yaml`.
- Reference runtime: `PrismML-Eng/llama.cpp` at tag `prism-b12178-03ec600`, built for CPU with `-DLLAMA_BUILD_SERVER=OFF -DLLAMA_CURL=OFF` (targets `llama-bench llama-completion llama-perplexity llama-tokenize`). The server target fails at the web-UI asset step; try `-DLLAMA_USE_PREBUILT_UI=OFF` when the draft-head measurement (P04) needs `llama-server`.
- Docker: `tools/bootstrap.sh` starts the daemon and pulls the image again.
- Probe of the reference runtime on this machine (4 cores, 15 GB): the 2B model decodes at 13.9 tok/s and reads a prompt at 26.9 tok/s. The 27B model loads (10 GB free after load), answers correctly, reads a prompt at 0.75 tok/s and decodes at about 0.2 tok/s. So: volume work on the 2B, about 20 minutes per 1,000 positions for a 27B spot check.
- Clones: `git clone --depth 1` of the two earlier studies, `PrismML-Eng/bonsai-demo` (at `71cbcc8`) and the fork.

Next, in order:

1. Owner gate: read `docs/00_hypotheses.md`; add own guesses before any numerics or simulator result exists.
2. WP2 numerics: NumPy model against the CPU runtime. Note from the kernel reading: the CPU path quantizes activations to 8 bits with one scale per 32 values before a PTQ1_0 matmul (`vec_dot_type` Q8_0), so a bit-exact integer lane against the CPU reference is possible. P04-P07 are scored here.
3. WP4: start from the Inkling framework (`sim/ops.py`, `sim/models/base.py`, `sim/engine.py`, `sim/stationary.py`, `sim/hardware.py`); add arithmetic classes for ternary terms, scale multiplies, state multiplies, attention multiply-adds and Hadamard add/sub; batched GPU baseline first; then platforms D1, D2, D3, D5, E1, E2.
4. WP5/WP6: port `rtl/nvfp4/flow/{orfs,pnr_jobs,power}.py` from the Inkling study (Verilator C++ harness, Icarus gate-level run with VCD, OpenSTA power in the ORFS image).

## 14. What the engineer's feedback changes (2026-11-24)

A working engineer was asked to read the Inkling 2 Small post. Reply: "I tried going through this a couple of times. But it really is too AI and couldn't make it through." This section overrides section 7 and parts of sections 5 and 6. Sections 5-7 told agents to copy the shape and voice of the two old posts. That was wrong: those are the posts that failed.

### What in the old post and study produces that reaction

Page furniture (a product landing page, not a technical note):
- hero, then four stat tiles ("3-4x", "~4x", "1.0x", "1.6M vectors, 0 mismatches")
- numbered kicker headings ("01 · The result", "06 · The method: We tried to prove it wrong", "07 · Next: Everything is open")
- a slogan after each section ("Customizable models need customizable silicon.", "The numbers on this page are the ones that passed these checks.")
- call-to-action buttons; no block diagram, no layout picture, only bar charts

Prose:
- every sentence short and flat after the Simplified Technical English rewrite, "Thus" as the only connective, question-then-answer openings
- process reported as if it were content: "36 numeric predictions, 21 in range", "two new reviewers found 23 problems", "1,589,011 vectors"

Claims:
- "We designed a core" and "We built the part that does the math" for a performance model plus one synthesized block. The study's own second review flagged "built"; the post kept it.
- the design is 521 dies of SRAM; break-even at 1.6 trillion tokens a day
- headline ratios with ranges such as 1.3x-8.2x, and cost "equal" with a range of 0.31x-2.63x

Research (from `data/reviews.yaml` of that study):
- the chip's speed is another vendor's published time per operation, not something the study derived
- the model predicted 0 of 4 real machines within 30%, then was still used for the headline
- the cost headline moved from 9.5x to 1.0x as unsourced inputs (packaging, volume, lifetime) were fixed
- the "reviewers" were fresh agents given a persona

### Rules from here (replace section 7)

1. Claim only what was built or measured. Verbs: measured, counted, laid out, simulated, estimated. Never "designed a chip".
2. Lead with things an engineer can check in a minute: counts from the real weights, post-route area, clock and energy of real blocks, a bit-exact match with PrismML's runtime, one block diagram, one layout picture.
3. One budget table carries the system-level story. Each line is measured by us or cited. The total is plain arithmetic a reader can redo. No simulator output and no Monte Carlo range as a headline. Sensitivity is two or three stated what-ifs.
4. Absolute units beside published figures (J per token, tok/s, mm2). No "Nx a GPU" headline unless both sides are at one stated operating point.
5. No economics in the post: no design cost, no break-even, no dollars per token.
6. A machine nobody would build is not a result. Packaging, power density, test and yield get a first-order check before a design point appears anywhere.
7. If a check against real silicon fails, say so and stop extrapolating from the model.
8. Agent checks are called automated checks. No "reviewers", no personas in public text.
9. Format: a technical note. The title states the finding and its scope. No stat tiles, no slogans, no numbered kickers, no call to action. Figures and tables carry units and conditions.
10. Prose: Ben writes it, in ordinary engineering English, not Simplified Technical English: connected sentences, reasons, units, what was a surprise, what is not known. Agents hand over a fact sheet (claims, numbers, sources, figures) and check facts afterwards. Agents do not polish style.
11. A person reads it before it ships: one chip engineer sees the figures and the budget table before prose exists. Ask the engineer who bounced off the old post where they stopped and why.
12. Repo: the README says what this is in five lines. Docs get one plain rewrite at the end. Predictions and logs stay in the repo and are not advertised.

### Work packages after this

- WP5/WP6 (ternary lane, DeltaNet head, one multiplier, Hadamard unit; placed and routed) and WP2 (numerics against the runtime) are now the result, not support for a simulator.
- WP4 shrinks to a budget for two or three design points (weights in HBM, weights in on-die SRAM, weights fixed), bottom-up from the measured blocks and cited memory figures. No fitted GPU model in the first release; GPU figures appear as PrismML published them. The edge and datacenter map stays, as rows of that table.
- WP7 becomes area and energy arithmetic only.
- WP8 keeps the mechanical audits (citations, number trace, units, labels). Agent attack rounds stay as internal checks. A human engineer read is added.
- WP9: new format, Ben writes.
- Predictions stay frozen. Those about platforms or cost that the smaller scope does not test are reported as not tested.

Started: builder agent on the ternary lane (reloadable with 2-bit codes, reloadable with packed bytes, fixed for 8 real groups), checked against a NumPy reference on real weights, placed and routed on ASAP7.


## 15. Plan revision 2 (approved 2026-11-25)

Section 14 said that Ben writes the prose and that an engineer reads the figures first. Four
decisions on 2026-11-25 changed that: an agent writes and Ben approves; the first release is the
measured core and one budget table; the Inkling post is rewritten first as a test of the format; no
engineer is available for a structured read. Where this section and section 14 differ, this section
holds.

### Context

- An engineer was asked to read the Inkling 2 Small post. Reply: "too AI and couldn't make it through."
- The first plan told agents to copy the shape and voice of the two old posts. Those are the posts that failed. This revision replaces that.
- Your four calls (2026-11-25):
  1. Agent writes the prose, you approve.
  2. First release = measured core + one budget table. No simulator output, no uncertainty ranges, no cost model.
  3. Rewrite the Inkling post first, as a test of the new format.
  4. No engineer available for a structured read.
- Read together, 3 and 4 mean: no formal reviewer, but you send the rewritten Inkling note to the same chat. That reaction is the only human signal in this plan. Say so if I read that wrong.

### Where things stand

Done and pushed (`Aercrist/bonsai27-core-study`, `main`, 10 commits):
- Tools installed, 7 nm flow smoke-tested.
- Workload from file headers: 26 of 27 PrismML figures reproduced.
- All 26.87B weights counted: 97.2% of 128-weight groups hold exactly 42 zeros, none more.
- 43 predictions frozen before measurement. 3 scored: 2 inside, 1 miss.

On disk, not reviewed, not committed (builder agent, stopped by a container restart):
- `rtl/lane/` (ternary lane in 3 variants, NumPy reference, checker), `flow/` (place-and-route scripts), `tests/test_rtl_lane.py`, `results/lane_verify.json`.
- Checker file reports 0 mismatches for all 10 designs, and the NumPy reference matched against PrismML's compiled C kernel. I have not rerun it.
- 3 of 10 designs closed timing after a clock search (both reloadable lanes, one fixed lane). 7 fixed lanes and all activity-based power still to run. `results/lane.json` not written.

Survived both restarts: weights (6.2 GB + 0.4 GB), reference runtime build, flow image data, all clones. Docker daemon is down and needs a start.

### Why the old post failed (evidence, kept short)

| Layer | What is there | 
|---|---|
| Page | Hero, four stat tiles, numbered kickers, a slogan after each section, call-to-action buttons. No block diagram, no layout picture. |
| Prose | Every sentence the same short shape. Process reported as content ("36 predictions", "23 problems found", "1,589,011 vectors"). |
| Claims | "We designed a core", "We built" for a model plus one synthesized block. A 521-die machine. Ratios with ranges like 1.3x-8.2x. |
| Research | Chip speed taken from another vendor's published number. Model missed 4 of 4 real machines. Cost headline moved 9.5x to 1.0x as inputs were fixed. "Reviewers" were agents with a persona. |

Worth knowing: that study's own `rtl/nvfp4/REPORT.md` holds real engineering (a lane measured at 31.9 um2 and 1.97 pJ per 16-value block at 556 MHz on the 7 nm kit; the guess before layout was 12 um2 against 33.9 after scaling; a fixed-weight version came out larger at equal throughput, with the reason). The post flattened it into slogans.

### Rules from here

1. Claim only what was built or measured. Verbs: counted, measured, laid out, simulated, estimated, cited.
2. Lead with what a reader can check in a minute: a picture of the layout, a table with units and conditions, the arithmetic.
3. One budget table carries the system story. Each line is measured by us, cited, or plain arithmetic on those.
4. Absolute units beside published figures. No "Nx a GPU" headline.
5. No design cost, break-even or dollars per token.
6. A machine nobody would build is reported as a negative result, not as the design.
7. Agent checks are called automated checks. No "reviewers".
8. Format: technical note. Plain label headings. No stat tiles, slogans, kickers, call to action.

### How the prose gets written (agent writes, you approve)

Honest position: this is the highest-risk choice of the four. The steps below lower the risk. They do not remove it. Gate T1 is the real test.

1. **Exemplars first.** Read 4-5 public write-ups by working chip engineers. Record concrete features: length, heading style, where figures sit, how numbers and limits are stated. That record becomes the writing brief.
2. **Fact sheet before prose.** One row per claim: number with unit, condition, evidence class (counted / laid out / simulated / cited / arithmetic), source key. A sentence with no row gets cut.
3. **Particulars from a real log.** `docs/log.md`: what was run, what failed, what surprised, with numbers. Real events only. Expectations quoted only from the frozen predictions file.
4. **Draft rules.** Every result is followed by its mechanism in the same paragraph. Units and conditions inline. Normal connectives (because, so, which, although). Paragraph length follows the explanation. No rhetorical questions, no slogan sentences, no paired one-liners. Do not explain what a chip engineer knows.
5. **Cold reads by fresh agents with no context**, three passes: where would a chip engineer stop reading and why; which paragraph claims something it does not support; which sentences read as machine-written. Revise, at most three rounds.
6. **Mechanical checks.** Every number on the page traces to generated data. A prose lint flags the known tells (uniform sentence length, short punchline ending a paragraph, banned phrases).
7. **You approve.** At that point you also choose byline and whether one line says how the work was made.

### Steps

**Step 0. Secure what exists** (first)
- Start Docker. Read the lane RTL and reference. Rerun the full checker and `make test`.
- If green: commit in small commits (author Aercrist, no trailers), push.
- Finish the remaining layout and power runs (resume the builder or run `rtl/lane/layout.py`). Write `results/lane.json`. Commit, push.
- Standing rule: container has restarted twice. Commit after each finished unit.

**Step 1. Inkling post rewritten as the format test**
- Source: `Aercrist/inkling2-core-study` at its published commit. Nothing new is modelled.
- Fact sheet splits that study three ways:
  - measured: the NVFP4 lane after place and route (area, energy, clock, critical path), and the fixed-against-reloadable result with its reason
  - derived: parameter count reproduced, bytes read per token, die-count arithmetic (393 GB -> 521 dies), stated as a negative result
  - modelled: system speed and cost. Named as modelled, moved out of the headline, borrowed inputs named as borrowed
- Figures: block diagram of the lane (inline SVG), layout picture (rerun that study's flow for one design; its work files are gone, the flow is in its repo), one results table, one arithmetic table.
- Built at a new preview path on the dev branch `claude/stoic-mccarthy-4z2683`. The live post stays untouched.
- **Gate T1 (you):** read the preview, pick the title, send it to the same chat, tell me what comes back.
  - Lands: you decide whether it replaces the live post. DeepSeek post gets the same treatment later.
  - Does not land: we find out why before any Bonsai prose is written. Fallbacks: you write the opening and the limits section, or the note shrinks to figures, tables and captions.

**Step 2. Bonsai measured core** (runs while T1 waits)
- Real activations: a small debug hook in the reference runtime dumps the 8-bit activation blocks for chosen matrices during a real prompt. Lane power rerun with real activity instead of synthetic.
- One multiplier placed and routed at 16x16 and 16x4 bits: measured energy for the scale, attention and state lines of the budget.
- Hadamard-1024 unit, integer, checked against an integer reference, placed and routed. Stated limit: the runtime does it in float.
- Budget table for three design points (weights in HBM, in on-die SRAM, fixed as logic): time, energy and area per token. First-order check of die count, power density and package before a design point is shown.
- Said plainly as not done in release 1: DeltaNet block in fixed point, whole-model numerics, GPU model, cost. Predictions that this leaves untested are reported as not tested.

**Step 3. Bonsai note** in the format that passed T1. Gate: you approve.

**Step 4. Release.** Clean rerun in a fresh container. Repo public and site merge on your word.

### Files

Study repo `Aercrist/bonsai27-core-study`:
- exist, to review and commit: `rtl/lane/{ternary_lane.sv, ternary_lane_packed.sv, ternary_sum.sv, ptq1_0_unpack.sv, gen_fixed.py, ref.py, verify.py, layout.py, designs.py}`, `rtl/lane/generated/`, `flow/{orfs.py, pnr_jobs.py, power.py, simlib.py, tb/}`, `tests/test_rtl_lane.py`, `results/lane_verify.json`
- new: `results/lane.json`, `tools/dump_activations.patch`, `rtl/mult/`, `rtl/fwht/`, `experiments/budget.py`, `results/budget.json`, `docs/log.md`, `docs/factsheet.md`
- reuse: `tools/fetch_gguf_manifest.py`, `tools/weight_stats.py`, `experiments/render_docs.py`, `sim/models/bonsai.py`

Site repo `benblaine/aercrist`, dev branch:
- new note page and its generated `data.ts` under `src/app/blog/<preview-path>/`
- reuse from `src/app/blog/post.css` and `src/components/blog/figures.tsx`: `.post-prose`, `.post-fig`, `.post-table`, `Photos`. Add CSS only where an element is missing.
- pictures under `public/images/`
- not touched until you say: the two live study posts, `posts.ts`, `sitemap.ts`
- private plan copy updated: `docs/studies/bonsai27-plan.md`

Inkling repo: read only. Its flow is rerun in scratch for the layout picture.

### Verification

- Study: `make test` green. Full lane checker: 0 mismatches in Verilator, Icarus and gate level. `results/lane.json` complete for all designs, each figure from a tool report. `make reproduce` regenerates the budget.
- Site: `npm run lint`, `npm run build`. Preview page opened in a browser at desktop and phone width. Script confirms every number on the page is in generated data. Prose lint clean. Cold reads reach the end.
- Human: Gate T1 reaction, recorded in the private plan.

### Risks

- Agent prose may still read as agent prose. Only T1 tells. Fallbacks listed at T1.
- No engineer checks the circuits or claims. Mitigation: claims limited to what tools report; RTL small enough for you to read (four files, about 200 lines).
- Container restarts. Mitigation: commit per unit, long runs resumable from scratch.
- Preview links may need a login. Mitigation: share link or page screenshots.
- ASAP7 is a predictive kit and activity is zero-delay. Both stated wherever a number appears.

## 16. Status log, 2026-11-25

- Step 0. Lane RTL, reference and checker read and rerun (0 mismatches, both simulators; reference
  equal to PrismML's compiled C kernel). Two injected faults were caught. Committed and pushed
  (`de608f5`, `dcc9c4e`, `c57b495`). Layout and power runs for the last fixed lanes still running.
- Step 1. Five engineer-written posts measured (`docs/studies/writing-brief.md`,
  `prose-reference.json`). Our two old posts fail on six measures: sentences of 12 words with a
  spread of 4.5, no sentence of 30 words, 6 to 9 connectives per 1,000 words against 19 to 25.
- Step 1. The Inkling lane was rerun for its picture and gave the committed result again (23.3 ps
  slack, 4,548 cells). Fact sheet of 166 rows generated (`inkling-note-factsheet.md`). Draft note at
  `/blog/nvfp4-dot-product-lane-asap7` (not indexed, not listed). Number trace passes. First prose
  lint: sentences too long (mean 24 words, 34% of 30 or more), paragraphs too even.
- Next: cold reads, revision, screenshots, Gate T1.

## 17. Status log, 2026-11-26

- Plan revision 3 approved (baseline first; Inkling repo to go public, pushes allowed; byline at the top with the AI line).
- Baseline built in the Inkling study: `nvfp4_dot_fx`, exact 57-bit sum, one rounding per row. Closes at 1,150 ps
  against 1,620 ps for the float block; 9% more cell area at the smallest clocks, 12.5% more at 1,800 ps, nearly the
  same energy per block; its limit is the shared stage S1. Same bits as the float block on all 3,538,944 outputs of
  the real expert. Reviewed: RTL read, checks rerun, a third fault injected and caught, three runs compared with raw
  reports.
- Round 2 of the three reads on draft 2. Stop test: reads through Checks, would forward. Tell test: about 15% "machine
  filler" by paragraph 3 (round 1: 55%). Claim audit: two arithmetic slips and 19 wordings that claimed slightly more
  than the evidence; all fixed. Reads kept in `inkling-note-reads-round2.md`.
- On the user's instruction the note went to production without a human read (Gate T1 skipped by the user): title
  "Float versus exact accumulation in an NVFP4 dot-product block on ASAP7". The old Inkling post was left untouched.
- Study repo: `main` brought up to date without force (new commit on top of the published one); README notice that
  the system-level figures are withdrawn. The repo is still private: only the owner can change that.
- Bonsai: lane results committed; power on real activations within 0.1% (reloadable) and 0.5-6% lower (fixed) of the
  synthetic run. Step 2b (multiplier, Hadamard) not started; brief written.

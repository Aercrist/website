# Cold reads of the NVFP4 note, round 1 (draft 1, 2026-11-25)

Private working document. Three fresh agents read a plain-text export of draft 1 (commit `a241512`).
They knew nothing of the work. These are automated checks, not reviews.

## Stop test: read as a sceptical chip engineer

File: /tmp/claude-0/-home-user/cd5cee63-47fb-5ae4-b295-2e3e97069b31/scratchpad/note-draft1.txt

**1. Where I stop.** I read through "Fixed weights" and leave at "The study went on to model a machine that avoids moving the weights by keeping all of them in SRAM on the dies, ...": an unbuilt machine, then the retraction of a post I never saw. I only skim Limits, where the most important admission sits (the 57-bit accumulator).

**2. Three checks.**
- Timing. Partly: period, typical corner, I/O delay, slack, path endpoints. Missing: clock uncertainty, a slow corner, logic depth, seeds. The 1,600 ps run reached about 1,617 ps, so 1,800 is a constraint, not the limit.
- Adder verification. No: "1,589,011 rows without a mismatch" has no split by category, no count of additions that rounded or tied, no TestFloat or formal run. By your account the real rows checked never round, so only random and directed rows test rounding.
- Power. Partly: VCD on the routed netlist with parasitics. Missing: glitches, so 1.97 pJ is a floor; read energy for 72 weight bits per clock.

Only a commit hash, no repository URL in the export: uncheckable as it stands.

**3. Reactions.**
- Nobody would do it that way: "S4 is a recurrence and has to finish within one clock." Only by your definition: interleave N rows through an N-stage adder, or use the exact 57-bit fixed-point accumulator that Limits concedes. Terms below 2^27 cannot overflow binary32, yet the critical path "ends at the overflow flag". 1,800 ps measures an unoptimised Yosys/ABC adder, not NVFP4.
- Wrong: "a binary32 accumulate makes the output of the block directly comparable with software." Your own "only 9% of the outputs match" refutes it; where outputs match, nothing rounded, and an exact accumulator would match too.
- So what: "hard-wired came out 1.72 times the area". A 288 × 72-bit standard-cell ROM plus the same datapath is obviously bigger; you call it "lopsided" yourself after headlining it.
- Hand-waving: "it did not stay bit-exact in Icarus". A timing simulation that disagrees with clean STA gets root-caused, not footnoted.
- So what: "lies in holding and moving its weights". Known; argued at batch one with no memory energy.
- Why tell me: "A second simulator, Icarus Verilog, repeated only 104 of them." and the nibble-order "r = 0.61" sentence. Work-log detail, not results.
- Do not reconcile: "all 13 routed netlists" (I count 12); 70+16+5+2 = 93% of cell area; the C line is 4× too large if D sums doubled values.

**4. Missing.** A baseline in the same flow (the fixed-point variant, an int8 MAC): you call ASAP7 numbers "useful relative to one another" and offer nothing to relate them to. ROM against SRAM per bit: 0.092 µm² per weight is about 0.020 µm²/bit of cells, your SRAM allowance about 0.060; never set side by side. Whose model, with a link. A named author.

**5. Value.** Most: "Place and route", then Limits. Least: "What we withdrew". Move Table 4 and the 235/521-die paragraph to a separate correction; move the fixed-point bullet up into "The arithmetic".

**6. Title.** Fits the block sections; hides the retraction. Plainer:
- "A 16-lane NVFP4 multiply-accumulate block, placed and routed on ASAP7"
- "NVFP4 dot product on ASAP7: 511 µm², 1.8 ns, 1.97 pJ per block"
- "One NVFP4 block on ASAP7, and why we withdrew our machine figures"

**7. Inflation.** Little. "closes timing" for one typical-corner seed. False precision: "511.1 µm²", "187,626 mm²" from an assumed density, "0.092 µm²" from two points. "0.59 mm² of cells and 1.25 W" will be quoted without its caveat. The AI-authorship line belongs at the top: agents wrote both the RTL and its checks.

**8.** Yes, to one datapath colleague: "Honest ORFS/ASAP7 numbers for an NVFP4 MAC, but the clock is an IEEE adder they put in the loop by choice; read Table 1 and Limits, skip the rest."

## Claim audit: every claim against the fact sheet, the report and the spec

Note: /tmp/claude-0/-home-user/cd5cee63-47fb-5ae4-b295-2e3e97069b31/scratchpad/note-draft1.txt. FS = /home/user/aercrist/docs/studies/inkling-note-factsheet.md, R = /home/user/inkling2-core-study/rtl/nvfp4/REPORT.md, S = /home/user/inkling2-core-study/rtl/nvfp4/SPEC.md.

**a. Unsupported**
1. "In both runs the critical path starts". R 8.2 "The critical path of both runs from" means both variants; nothing on the 1,600 ps run. Say: "in both variants".
2. "the same 4,548 cells". FS has only picSlack for the rerun. Say: the slack only.
3. "Every number on this page is generated from the result files". FS sources include S, R, docs, the old post's data.ts and the rerun. Say: "sourced in the fact sheet".
4. Figure 1: M5/M6 straps, where each stage sits, A and B. In no file.

**b. Evidence class**
5. "This note keeps to what was built and measured"; "it uses 1.97 pJ". FS: power rows are "simulated", token figures "arithmetic", SRAM "assumed", 521 dies "modelled". Say: "laid out and simulated".
6. Figure 2 "flip-flop counts are from the routed netlist". FS s0Flops–s4Flops: evidence "spec" (S §4); only the total is routed.
7. "1.25 mJ", "1.25 W". One row and 8 tokens applied to 40 layers; R 8.3 has 1.933 for w2, 1.943–1.968 across rows. Say: "at the w13 row 0 figure".
8. "with the scales this checkpoint uses". R §6: one expert, embedding-derived tokens, CPU torch, no second-level scales. Say: "this expert".
9. Table 4 "Simulator". FS modCerebras, modGroq: declared upper bounds. Say so.
10. "soft, since 52%"; "storage alone already rules it out". FS laneScaled: NVFP4 lanes also carry two assumed factors; FS sramDensity's basis (36 mm²/64 MB) is 0.56, not 0.5. Say: "under these assumptions".

**c. Arithmetic**
11. Table 1 "53% utilization after routing". FS cellArea/coreArea: 511.1/982.6 = 52.0%; FS utilPct carries the same mismatch (probably the 291 tap cells). Say: 52%.
12. "1.68 times the energy", "11% less energy". Printed values give 3.28/1.96 = 1.67 and 1 − 1.64/1.83 = 10%; only R 8.3/8.4's unrounded values give the claims. Say: three decimals.
13. Table 4 "+65%". 389/235 = +65.5%; needs 235.8 (1/4.24 ms, FS pubH200), which prints as 236.

Recomputed and correct: 123 fJ, 637 million, 1.15 s, 1.25 mJ, 1,147, 0.59 mm², 1.25 W, 235 dies, 1.72, 4.0×.

**d. Contradictions**
14. "19.3 TB/s … feeding NVFP4 arithmetic that fits in 0.59 mm²". FS nvBytesToken: only 5.73 GB per token is NVFP4, so 5.73 TB/s (1.2× an H200) feeds those lanes. Say: 5.73 TB/s.
15. "three mantissa bits" against "two 4-bit scale mantissas". FS mantBits: 4 bits includes the leading one. Say: "4-bit significands".
16. "Everything is in the repository … at commit f2a3bd8". R §9: "Not committed, not pushed. Place-and-route work files are in scratch, not in the repo." Say: scripts and results/silicon.json.
17. "had nothing to do with the weights". R 8.4 says only that the ratios "overstate the saving"; one-block rows also fold constants. Say: "partly the missing adder".
18. Figure 2, S3: "24 b + exponent" in "31 flip-flops" leaves 7 bits for exponent, sign and flags; S §4 gives no S3 width.

**e. Mechanisms**
19. "The cost … therefore lies in holding and moving its weights". Rests on cell area for 57% of the operations; FS laneMm2: the modelled machine's lanes take 134,274 mm² against 187,626 of storage. Say: "the NVFP4 cell area is small".
20. "GPU kernels also accumulate in FP32 … so … directly comparable". R §10.1 lists this as an assumption; only CPU torch was compared. Say: "we assume".

**f. Technical**
21. `acc += (float)D[b] * sw[b] * sx[b]`. With D the doubled-value sum this is 4 times S §2's term (`2^(Ew+Ex−22)`); S's C line shares the slip. Say: D in value units.
22. "Combinational cells make up 70%". Multi-input cells only; inverters add 8%.

**g. Cannot confirm from the files**
What the earlier post "led with" and said (FS oldSpeedLow/High, oldTpj only); H200 4.8 TB/s; the four published speeds; "MXFP8" (FS: "FP8"); the 521-die machine (FS only). Also 1/(1,981 × 3.91 µs) = 129, so the borrowed constant looks like Table 4's Cerebras figure, which the "same simulator" misses by 86%.

**h. Not in the fact sheet**
"5 µm"; M5, M6; the rerun's 4,548. In S but not FS: five stages, "M 8 b", "32 b", "four exponent bits, three mantissa bits". Derivable only: "144 b", "E 5 b".

**Best supported**
- Timing closure at 1,800 ps, 23.3/38.1 ps slack, 511.1 µm² (R 8.2).
- Exact block term, one rounding per block (S §2).
- Fixed real row at 1.72 times the area, five rows routed (R 8.3).

## Tell test: which sentences read as machine-written

Read only the one file; nothing changed. P1–P3 are the opening paragraphs; elsewhere, section plus paragraph number. Ellipses mine.

**1–2. Machine-voice lines and rewrites**

a. P3: "Those figures came from a simulator and we no longer stand behind them, for reasons given near the end. This note keeps to what was built and measured: one block, on a predictive kit, with its limits listed." Press-office retraction, reason withheld; then colon, list of three, mission statement.
→ "Those figures came from a simulator that missed four published machines by more than 30% each (Table 4), so we have withdrawn them. Everything below is one block on a predictive kit."

b. Count announcers, three times: "Two caveats apply to all of this." / "Two things qualify these figures." with "The second point is that" / "and two facts about it make them unfit to publish". Over-signposting.
→ Delete the first two sentences; write "The block also has no clock gating."; cut the third to "Both figures came from a simulator."

c. P2: "and not smaller as one might expect; the section on fixed weights explains why, and shows the case where fixing the weights does help." A "not X" turn plus signposting, in a 43-word sentence.
→ "…at the same throughput, although hard-wiring is supposed to make it smaller. The Fixed weights section has the reason, and the case where it does help."

d. Token P2: "The cost of running this model therefore lies in holding and moving its weights, and the lanes are a small part of it." Thesis closer in abstract nouns.
→ "So the cost of running this model is mostly storing and moving its weights, and the lanes are a small part of it."

e. Withdrew: "We do not think a model with that record should rank a machine that does not exist, so the ratios are withdrawn." Verdict written to sound principled.
→ "With errors that large on machines that exist, we can't use it to rank one that doesn't, so we withdrew both ratios."

f. Token P3: "The arithmetic of that choice is short." Sounds wise, says nothing. → Delete.

g. Token P1: "The block is enough to work out what the NVFP4 arithmetic of the model costs, provided nothing but the block is counted." Abstract hedge.
→ "From the block we can count what the model's NVFP4 arithmetic costs, for the blocks alone."

h. Same paragraph: "taken here as a convenient unit and not as a design point". "X and not Y" again. → "which is only a convenient unit here".

i. "Its price is a floating-point adder inside a loop, and that sets the clock." and "That is the loop-carried binary32 addition." Short closers restating P2.
→ "The cost is a floating-point adder inside a loop."; merge the second: "…and the rounding of S4, i.e. the loop-carried binary32 addition."

j. Arithmetic P3: "The model's files define the formats; the order and precision of the accumulation are our choice." Tidy antithesis.
→ "The formats come from the model's files, but we chose the order and precision of the accumulation."

k. "Of" stacks: "the report_power of OpenSTA", "the repository of the study". → "OpenSTA's report_power", "the study's repository".

**3. Long sentences to split**

- Checks, "The reason is that with the scales…" (44 words): stop after "of that unit"; then "So no addition rounded…".
- Checks, "With random codes and scales…" (42): stop after "bit for bit"; drop "since" and start "PyTorch adds…".
- Checks, "They are real token-embedding rows…" (46): stop after "our own quantizer"; then "On every row we compared, it gave the same codes and scales as…".
- Checks, "The byte layout of the weight files…" (56): stop at the colon; the two correlations become their own sentence.
- Pipeline, "S3 counts leading zeros and shifts…" (38): stop after "normalised operand"; then "S4 is the accumulator: …".
- Token P3, "That count is soft…" (43): stop after "was assumed"; then "The storage alone already rules it out…, so we report it as a negative result."

**4. Paragraph shape**

Too alike: nearly every paragraph is three to five sentences and ends on a wrap-up ("That is…", "That comes to…"). Sentence lengths look inside your band, so shape is the problem.
- P2: break before "A version with the weights of one row hard-wired…".
- Arithmetic P2: give the C loop sentence its own one-line paragraph.
- Pipeline: move "A row of 288 blocks takes 288 clocks…" to the end of the stage paragraph.
- Checks P3: merge the token-row caveat into Checks P1, where the rows are first described. The byte-layout check then stands alone.
- Power P2: break at the clock-gating sentence.
- Token P2: leave "The MXFP8 and BF16 parts…" as a one-line paragraph.
- Token P3: break after "before any logic."
- Limits bullet 2: split into two bullets.

**5. Leave alone**

"Inkling 2 Small…", "An NVFP4 value…", "Doubling a value…", "Each sum must…", "The RTL is produced…", "The flow is…", "Combinational cells…", "Hard-wiring the weights…", "The reason is that at…", "Constants fold only…", "One result had…", "Everything is in…", "How this was made…", both figure captions, Limits bullets 1 and 3 to 7.

**6. Five worst, ranked:** a, b, d, e, f.

**7.** About 55% by the end of P3. P1 and P2 are dense enough to pass; P3 reads as a communications statement. The biggest single reduction is rewrite a, which states the reason and drops the "what was built and measured" line. Roughly 35% afterwards.

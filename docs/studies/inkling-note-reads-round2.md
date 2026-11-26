# Cold reads of the NVFP4 note, round 2 (draft 2, 2026-11-26)

Private working document. Three fresh agents read a plain-text export of draft 2 (commit `445e095`),
which had both versions of the block. They knew nothing of the work. Automated checks, not reviews.
Their findings were applied before the note was published.

## Stop test: read as a sceptical chip engineer

Reader report on /tmp/claude-0/-home-user/cd5cee63-47fb-5ae4-b295-2e3e97069b31/scratchpad/note-draft2.txt, read as the ASIC engineer described.

**1. Stop point.** I read through "Checks", skimmed "Fixed weights" and closed at: "At 1,000 tokens per second, which is only a convenient unit here, that is 733 blocks, 0.43 mm² of cells and 1.31 W, with no memory, wiring or control." That is a glitch-free floor times 733 with everything dominant excluded. I got that far because paragraph 2 gives period, area, energy and corner at once, Table 1 has slack and path depth, and the note names its own holes.

**2. Three checks.**
- Timing conditions and baseline. Given: TT 0.70 V 25 °C, one seed, no uncertainty, Yosys/ABC. Missing: slow corner, hold, skew, post-route DRC count, and a calibration design (a known open FP adder through the same flow). Without one, 1,620 ps is unanchored.
- What "bit for bit" is against. Given: row counts, two mutants, "There is no formal proof". Missing: coverage, RTL-to-netlist equivalence (gate simulation only "on its power rows"), mutants on the float version. RTL and references share an author, and the PyTorch comparison is on data where nothing rounds.
- Power activity. Given: zero-delay VCD, one weight row, 8 token rows. Missing: glitch power, the big unknown for a multiplier and adder tree.

Rechecking means rerunning the flow: "The place-and-route work files are not in the repository".

**3. Reactions.**
- "With each version at its own smallest clock it has 9% more cells" is wrong. Table 1: 5,028 against 4,819 is 4%; 9% is the area.
- "So taking the floating-point adder out of the loop shortens the clock period by 29%": against an adder that Limits calls "not optimised", by a design limited by an unbalanced S1. Two unfinished designs, not an architectural result.
- "We built IEEE behaviour in full, and it sits on the critical path." Nobody leaves dead logic there; remove it and rerun, you made 17 runs anyway.
- "With S1 split into two stages the exact-sum version would go faster still, though we did not build that." Hand-waving; it is a generator.
- "On the real rows no addition is ever inexact." Then why a binary32 adder, and why 57 bits? An integer accumulator sized to the real scale range is absent. "Ever" rests on "a sample of 12,006 additions" and on token rows that "are not activations of the running model".
- "The result is therefore larger than the reloadable block": storage counted on one side and not the other, for a ROM in standard cells nobody would build.
- "They are the same order of magnitude, but we would not read more into them than that." Then why tell me?

**4. Missing.** A plain int4 or int8 MAC through the same flow, to place 123 fJ; slack against constraint for all 17 runs; a histogram of real scale exponents and accumulator bits used; glitch-inclusive and clock-gated power; the cost of delivering 144 bits per clock at 870 MHz; activations from deeper layers.

**5. Value.** Most: "Place and route" (path description, non-monotonic slack, area breakdown) and the discarded one-block result. Least: "The earlier post" with Table 4, then "One token in blocks". Cut both, and the intro paragraph about the earlier post, which I never read; put the retraction on that post.

**6. Title.** Fits the hardware but hides the comparison; "16-lane" is unexplained. Plainer:
- "Float versus exact accumulation in an NVFP4 dot-product block on ASAP7"
- "An NVFP4 dot-product block on ASAP7: binary32 loop against a 57-bit exact sum"

**7. Inflation.** Opening on "a 594-billion-parameter mixture of experts" for a 4,548-cell block; "1.2 times the 4.8 TB/s memory bandwidth of an H200"; "On every real row of the model we tried" when the activations are constructed. Otherwise it deflates itself; it is not marketing.

**8. By-line.** Useful to know, and it lowers my trust in "no mismatch": designer and checker are the same agents, and "under my direction" does not say whether a human read the RTL or a timing report.

**9.** Yes, to one colleague: "Honest small OpenROAD/ASAP7 exercise on float versus exact accumulation; weak baseline adder, no glitch power, skip the token arithmetic."

## Claim audit: every claim against the fact sheet, the report and the spec

Abbreviations: FS = fact sheet, R = REPORT.md, S = SPEC.md.

**c. Arithmetic**

Everything else recomputes correctly (percentages, energies, per-token and per-1,000-token figures, TB/s, dies, per-bit figures, table totals). Two errors:

1. "it has 9% more cells": R 12.4 gives cells 5,028/4,819 = +4.3%; area 586.4/536.9 = +9.2% (FS fxAreaBestPct). Say "9% more cell area".
2. "13% larger and uses the same energy per block": 575.0/511.1 = +12.50%; 1.980/1.967 = +0.7%. Say "about 12.5%" and "nearly the same".

**d. Contradictions**

3. "the last section has the table" and "The SRAM allowance used in the last section": both are in "The earlier post"; Limits and Reproducing follow it.
4. "The rounding logic is therefore exercised only by the stress and directed rows": contradicts Table 2's 228,000 random rows and the later "With random codes and scales the additions do round". Say "was counted only on" (R 5).
5. "The token rows in all of this ... are real token-embedding rows": Table 2 and R 5 also list Gaussian, heavy-tailed, sparse and random rows, and SwiGLU outputs.

**b. Evidence class**

6. "at the 2.06 pJ measured on one row": FS fbPower is simulated, fbEnergy arithmetic. Say "simulated".
7. "In every run its worst path is the accumulator loop ... 53 to 56 cells deep": R 12.6 gives the path for two of seven runs. Say "at 1,800 and 1,620 ps".
8. "On the real rows no addition is ever inexact": FS covRealAdds is a 12,006 sample; R 6 shows it for one expert.
9. "On every real row of the model we tried, the two give the same bits": FS defsReal says references only, one expert.
10. "Every number is traced to a result file": FS has rows with no source (romBitUm2, blocksToken, fxKBlocks) and an uncommitted rerun (picSlack). Say "to the fact sheet".
11. "We built IEEE behaviour in full": S 2 has one rounding mode, a canonical NaN, no subnormals, no flags. Say "IEEE round-to-nearest-even addition with overflow".
12. "went through the same groups": R 12.2 and 12.7 show no eight-row or fixed-weight groups.

**e. Mechanisms**

13. "They work once per row, so the result appears 7 clocks after": the two stages cause the latency; S 5.3 says the logic before S5 switches every clock.
14. "because the exact-sum version needs 414 flip-flops": R 12.4 shows flip-flops add 41.1 of the 63.9 µm² and combinational cells 24.0. Say "mostly because".
15. "With S1 split into two stages the exact-sum version would go faster still": untested; R 12.6 shows only that S1 is worst (S6 next, 143 ps).
16. "each additional hard-wired weight costs 0.092 µm²": a two-point slope (R 8.4) that includes unfolded multipliers and 75 flip-flops. "0.039 ... at the utilization of this block" uses the reloadable block's 52%.
17. "the adder tree, the scale multiplier ... are unchanged": R 8.4 says zero weights drop out of the tree and the weight side of the scale product is constant.
18. "The last 10 or 20 ps ... noise": R 12.7 says seed spread was not measured; the observed inversion is 6.5 ps.

**f. Technical**

19. "meets 288 different weights": a 4-bit code has 16 values. Say "288 table entries".
20. "Its exponent is the sum of the two scale exponents": S 2 gives Ew + Ex − 22.
21. "3.91 µs per operation": the unit is undefined in the files and cannot be a multiply-accumulate.

Minor: "104 rows of the float version" is 96 plus 8 on a fixed module (R 5); Table 4's "+65%" is +65.5% from the shown values.

**g. Cannot confirm from the files**

"Thinking Machines"; "the repository is linked at the end" (the export has no link); Figure 1's placement description; "no formal proof and no ... TestFloat"; TokenSpeed being "open"; "MXFP8" (FS says FP8); fixed modules "each on real, synthetic, random and edge token rows"; "Neither version has clock gating" for the exact-sum version; the earlier-post ratios, the H200's 4.8 TB/s, the cache die's 0.56 and Table 4's inputs (FS only).

**h. Numbers not in the fact sheet**

The "5 µm" scale bar; "four exponent bits, three mantissa bits"; "7 nm"; "10 or 20 ps". FS row fixedPointBits is stale ("288-block row ... Not built") against the built 512-block register.

**Best supported**

1. Table 1: every cell matches R 12.4; energies recompute.
2. Verification totals 1,589,011 and 1,181,020 sum exactly from R 5 and R 12.2.
3. Clock results: 1,620 and 1,150 ps, misses of 0.8 and 8.4 ps, exact-sum limited by S1 (R 12.5, 12.6).

## Tell test: which sentences read as machine-written

Line numbers (L) are the file's. Most of the note is already in register; what remains is a repeated skeleton (flat short opener, facts, flat short closer) and four "therefore"s.

**1–2. Machine-sounding lines, with rewrites**

1. L115 "We built IEEE behaviour in full, and it sits on the critical path." Punchy closer. Fold into the previous sentence: "...in any row the ports can deliver; it is on the path only because we built IEEE behaviour in full."
2. L165 "What the comparison gives is the price of the table." Pseudo-cleft signpost. "The comparison does put a price on the table: between a row with one repeated block..."
3. L200 "The machine itself was also not one to build." Sounds wise, says nothing. Join it to its reason: "The machine was also not one to build, because it kept all 393.5 GB..."
4. L63 "and it is a choice, since the formats come from the files of the model but the order and precision of the accumulation are ours". Portentous; tidy antithesis. "We defined it this way first. The model's files fix the formats, but we had to pick the order and precision of the accumulation ourselves."
5. L16 "They differ in how they add the blocks up." Signpost. Fold into the sentence before: "...exactly, and differ in how they add the blocks up."
6. L191 "With errors that large on machines that exist, we cannot use it to rank one that does not". Tidy antithesis. "Errors that large on existing machines mean we cannot use it to rank an unbuilt one."
7. L175 "One result had to be thrown away." Teaser hook. "We had to throw away the first fixed blocks we built, which were rows only one block long."
8. L52 "Everything else here is one block on a predictive kit." Short scope-closer. "The rest of this note is about one block on a predictive kit."
9. L150 "On the real rows no addition is ever inexact." Claim, then the next sentence repeats it as evidence. Merge: "On the real rows no addition is inexact: in a sample of 12,006 additions the integer model counted none that rounded."
10. L156 "PyTorch adds 4,608 products ..., while the block adds 288 exact terms in block order." Explanation parked as a closer. Attach it to the previous sentence with "because"; delete "in turn" above.
11. "therefore" at L14, L121, L150, L163. Formal connective tic; use "so": "So the inner loop of the model is...", "So read the last 10 or 20 ps of either figure as noise."
12. L119 "414 flip-flops against 273 for the wider accumulator and the two extra stages". Misattached; reads as 273 for the accumulator. "...because the wider accumulator and the two extra stages take the exact-sum version to 414 flip-flops, against 273."

**3. Long sentences**

- L14, 44 words: stop after "software references."; continue "We then placed and routed them on ASAP7...".
- L16, 51 words ("The first rounds to binary32..."): stop after "that adder sets its clock."; continue "It meets 1,620 ps at the typical corner (0.70 V, 25 °C) in 536.9 µm² of standard cells, at 2.02 pJ per block."
- L115, 43 words: "In every run its worst path is the accumulator loop, 53 to 56 cells deep. It runs from the flag that marks the first block of a row, through ... into the overflow flag."
- L63, 41 words ("Block terms are multiples..."): stop after "up to 512 blocks."; continue "The result is rounded to binary32 once, at the end of the row."
- L163, 39 words ("At that rate each of the 16 lanes..."): stop after "in turn."; continue "The constants then become a table...".

**4. Paragraph shape**

Lengths vary enough; keep the three one-sentence paragraphs (L106, L123, L184). The sameness is the flat short opener or closer at L16, L52, L115, L165, L175 and L200, which the rewrites remove. Beyond that:

- Move L121 (seed noise) above L119, so the caveat precedes the conclusions drawn from the search.
- Break L128 before "For the float version at 1,800 ps the dynamic power is".
- Break L156 before "With the scales of this expert".
- Keep L16's "On every real row..." inside its paragraph.

**5. Leave alone**

"The RTL, the checks"; "Cell area leaves out"; "An NVFP4 value"; "Doubling a value"; "The block does that"; "The two definitions"; "The float version has"; "Each sum must"; "The exact-sum version keeps"; "The flow is"; "The exact-sum version meets"; "Of the cell area"; "These figures are"; "Neither version has"; "A script generates"; "The exact-sum version went"; "A second simulator"; "The token rows"; "Those blocks read"; "The MXFP8 and BF16"; "The earlier post said"; every Limits item; both Reproducing paragraphs; all captions.

**6. Five worst, ranked**

1. L115 closer. 2. L165 opener. 3. L200 opener. 4. L63 "it is a choice". 5. L16 signpost and the 51-word sentence after it (mild, but in the opening).

**7. Guess**

About 15% by the end of the third paragraph; the opening is dense with numbers and has no filler. Nearer 25% by the end of the note, as the short closers accumulate. Biggest single change: rework L16 (fold the signpost, split the 51-word sentence), the only spot in the opening that reads as glue.

**Not style, but an engineer will catch these**

- L119 "it has 9% more cells": Table 1 gives 5,028 against 4,819 cells, which is 4%. The 9% is cell area (586.4 against 536.9 µm²).
- L52 and L165 say "the last section", but two sections follow "The earlier post".
- The disclosure says "my direction"; the body says "we".

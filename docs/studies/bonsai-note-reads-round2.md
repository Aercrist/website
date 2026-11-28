# Bonsai note, draft 2: three cold reads (28 November 2026)

## Stop test

- **Where it stops:** at "Measured alone, a lane carries costs that an array would share."
- **Forward:** to one colleague at most, as a rough negative data point.

Objections, most serious first:
1. D3 is the naive structure: one adder tree per group, nothing shared across rows. Not tried: shared subexpressions across rows (multiple-constant multiplication), lookup tables over activation patterns (T-MAC style). So 81 dies is an upper bound, not a verdict.
2. Leakage is a choice: RVT cells at 25 °C on ASAP7, no HVT, no power gating, no hot corner. It could be off by about 10 times either way, and it is 92% of D3.
3. The fixed 1,000 tok/s hides D3's one structural advantage: a pipelined hard-wired design gains most from throughput.
4. The energy per weight is mostly overhead: input registers, port buffers and the clock tree. D3 drops the registers from its area but keeps them in its switching energy.
5. No outside baseline: no int8 or int4 MAC lane, no published ternary accelerator, no GPU figure.
6. The budget headlines are obvious, and D2 rests on soft inputs.
7. D3's activation wires look implausibly low, and gathering the outputs and reducing them across rows is left out.
8. Physical-design rigour is weak: no clock uncertainty, one seed, one corner, no IR-drop check.
9. Zero-delay power misses glitches in the adder trees. One prompt is thin data.
10. The budget uses the slow R1 when an obvious fix exists.
11. The 0.46 ratio is the expected result; it was predicted at 0.5.
12. The prediction ranges are wide.
13. The checks come from one pipeline.
14. The integer stand-ins come with no accuracy evidence.

What it found interesting:
- a checkable negative result for naive hard-wiring;
- the cost of the PTQ1_0 unpack;
- the D2 tiling argument (2.9 against 51 mJ);
- arithmetic that holds up, and a candid Limits section.

## Claim audit

Almost all of the numbers recompute.

**Errors:**
1. The gate-level counts include the power runs.
2. The listed D2 lines add up to 13.6 mJ, not the 19 mJ total.
3. The N2 macro density gives 1,402 mm², not 1,100.
4. The clock search is not "smallest in 10 ps steps"; most lanes have gaps of 20 to 70 ps.
5. The scale multiplies are undercounted. Confirmed: PrismML's `ggml_vec_dot_ptq1_0_q8_0_generic` does 4 activation-scale multiplies plus 1 weight-scale multiply per group.

**Overclaims:**
6. The D3 lane area and leakage are adjusted, not measured.
7. The 49 W rests on that scaling.
8. "Lower bound" for HBM is unsupported; say "probably low", and note the 6.4 Gb/s.
9. The adder tree shrinks (624 full adders against 1,056); it does not stay.
10. The 317 µm² mixes in the clock targets; it is 268 at relaxed clocks.
11. "Ratios firmer" is untested.
12. Integer stand-ins, not "the multipliers the model needs".
13. The shared column registers are an assumption and are not counted.
14. Only P25 depends on the estimate.

**Nits:**
- F2 has 90 inputs.
- 0.08% is of the weight terms, not of all operations.
- The rounding of the sums.
- The N = 256 floorplan differs from the lanes'.
- The ssm_alpha and ssm_beta F32 matrices are left out.
- "Matches" rather than "follows".
- The fact-sheet evidence classes.

## Tell test

- **Chance a reader thinks "AI":** 50 to 60%, mostly in the intro (paragraphs 3 and 4).
- **Tells:**
  - every sentence 20 to 35 words long;
  - "against" used for every comparison;
  - a caveat clause ending most paragraphs;
  - "Those totals mostly confirm what one would expect, so they get less room here.";
  - "which" chains;
  - "at any rate" read as the idiom;
  - the AI line in the passive.
- **Keep:**
  - the slack figures from the sweep;
  - "There is no reset and no enable.";
  - the RTL comment;
  - F2;
  - the out-of-memory line;
  - the Limits list and the captions.

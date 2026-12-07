# Bonsai note, draft 1: three cold reads (27 November 2026)

The draft was read by three fresh agents. Each had only the page text; the claim audit also had the study repository.

## Stop test (sceptical senior ASIC engineer)

- **Where it stops:** after the lead, then skips to the budget and stops for good at "The area is a lower bound, because it counts bit cells only."
- **Forward:** not as written.

Objections, most serious first:
1. D2 leaves out the energy of moving weights across about 1,000 mm² of dies. At about 0.1 pJ/bit/mm this could be tens of mJ per token, more than the 15 mJ total.
2. The "8 KB arrays next to each lane" what-if does not match 318 lanes, which need about 17.6 MB each.
3. The D2 die count uses bit-cell density. Shipped SRAM-heavy chips are far less dense, so P31 (3 to 10 dies) is probably right, and calling it a miss is backwards.
4. The total mixes nodes: ASAP7 logic, TPUv4i 7 nm SRAM energy, N5 bit cell, HBM2 energy used for HBM3E.
5. D3 is charged idle leakage, while D2's SRAM leakage is left out.
6. D3 is a straw man: every lane registers its own copy of its inputs, and there is no power gating. Without the registers it is 80 dies.
7. Batch 1 makes D1 look as bad as possible. Batching is not examined.
8. The lane is measured alone, so the input registers and port buffers are not shared across rows.
9. The HBM figure is optimistic by the note's own second source.
10. No clock uncertainty, one placement seed, zero-delay power: fine for ratios, weak for absolute numbers.
11. The R1 unpacker is not pipelined, and the budget takes the slow R1 anyway.
12. Integer units stand in for floating point, so attention energy is understated.
13. The prediction ranges are wide, so 8 of 12 inside means little. P29 is off by about 150x.
14. One prompt of 98 tokens, from 4 of 401 matrices.
15. Every check comes from one pipeline.
16. Obvious results: HBM dominates at batch 1, and the model as logic needs hundreds of reticles.

What it found interesting:
- the fixed lane is 0.46 of R2 in area and energy;
- the cost of the PTQ1_0 unpack;
- attention energy equals lane energy at about 9,400 tokens;
- real against synthetic activations changes little;
- the exclusions list and the reproducibility.

## Claim audit (21 items)

**Errors:**
1. 199,987,200 is the groups a token multiplies, not every group of the model (209,920,000); the embedding table is left out.
2. "Uses every weight once" contradicts the 26.9 B parameters, since the embedding is only looked up.
3. The D2 and D3 storage leaves out the embedding table (278 MB, about 47 mm² of bit cells).
4. "The same paper" points to the wrong paper for 6.24 pJ/bit (that is Olgun et al., HBM4 at 4.8 Gb/s).
5. RTL vector counts are presented as gate-level checks. Gate level: the multiplier at 4,160 vectors, the FWHT at 554 transforms each.

**Overclaims:**
6. "Laid out the Hadamard transform the model needs": N = 1024 was not laid out.
7. "Every line is a count times measured or cited": the Hadamard lines are estimated.
8. "Removes only the selection": hard-wiring also removes the zero-weight inputs and their registers.
9. Mean magnitude is not switching activity.
10. The 317 µm² includes repair buffers.
11. The Kogge-Stone structure is not shown, only the map file.
12. Not every matrix is ternary (ssm_alpha and ssm_beta are F32).
13. "High for a stack" has no source.

**Nits:**
14. 26.9 B is the language model only.
15. Write 274 fJ, not 270.
16. The 80 W leak does not depend on the rate; per token it is 80 mJ.
17. Label the D3 memory lines as "full-precision only".
18. Mark the estimated predictions in Table 4.
19. The rounding rule.
20. 1 W/mm² is an unsourced assumption.
21. Part of the 208 W is spent in the PHY.

## Tell test

- **Chance a reader thinks "AI":** close to 100% with the disclosure; about 60% by paragraph 2 without it.
- **Tells:**
  - every paragraph the same shape and length;
  - repeated habits: "comes to", "X, or Y", "real";
  - the same verdict sentence opening D3, D2 and D1;
  - "not because of its logic", a tease and reveal;
  - number-piled sentences;
  - "The rate is a choice";
  - "the same paper" with nothing to point back to;
  - "Nothing was fabricated" reads badly in an AI-disclosed note.
- **Keep:**
  - the out-of-memory story;
  - the RTL comment;
  - "There is no reset and no enable.";
  - the D3 reasoning;
  - the flip-flop arithmetic;
  - the honesty and the tables.

# Writing brief for technical notes

Private working document. Written 2026-11-25, after an engineer answered the Inkling 2 Small post
with "it really is too AI and couldn't make it through".

The brief is derived from five write-ups by practising hardware engineers, measured with
`scripts/prose_stats.py`. The measurements are in `prose-reference.json`. The pages themselves are
not copied here.

## The reference pages

| page | words | words per sentence (mean, sd) | sentences of 30+ words | of 8 or fewer | connectives per 1,000 words | paragraphs ending on a short sentence |
|---|---|---|---|---|---|---|
| Shirriff, "Inside the Intel 8087 chip: floating-point addition and subtraction" (righto.com, 2026-10) | 4,613 | 16.5, 7.0 | 3.9% | 8.9% | 19.3 | 10% |
| Gisselquist, "Comparing the Xilinx MIG with an open source DDR3 controller" (zipcpu.com, 2025-05) | 10,895 | 17.3, 8.3 | 8.7% | 10.3% | 25.3 | 0% |
| Verbeure, "Increasing Frequency Counter Precision with Linear Regression" (tomverbeure.github.io, 2023-06) | 3,342 | 17.4, 10.1 | 12.0% | 15.1% | 22.1 | 15% |
| Verbeure, "The Stunning Efficiency and Beauty of the Polyphase Channelizer" (2026-02) | 5,041 | 20.5, 14.9 | 15.9% | 9.8% | 21.0 | 14% |
| Luu, "Computer latency: 1977-2017" (danluu.com) | 4,017 | 26.1, 16.3 | 31.2% | 9.1% | 19.2 | 16% |
| **our Inkling 2 Small post** | 884 | 12.6, 4.5 | 0% | 20.0% | 5.7 | 30% |
| **our DeepSeek post** | 1,087 | 11.9, 4.7 | 0% | 26.4% | 9.2 | 13% |

The old posts used none of the usual stock phrases. What gave them away is the build of the text:
every sentence short and of the same length, no sentence long enough to carry a reason, almost no
"because", "so" or "which", and a short flat sentence closing one paragraph in three.

## What the reference pages do, and what we do

1. **Length follows the content.** 3,300 to 10,900 words. Ours cover one block, so 1,500 to 2,500
   words, with a figure or table about every 300 to 400 words.
2. **The title names the thing.** "Inside the Intel 8087 chip: floating-point addition and
   subtraction". "Comparing the Xilinx MIG with an open source DDR3 controller". No verdict, no
   number, no promise.
3. **The opening says what the thing is and what the author did**, in the first or second
   paragraph. "In this article, I examine the 8087's microcode and circuitry to explain exactly how
   floating-point addition and subtraction are implemented". Luu gives the results table directly
   after the first paragraph: "Here are the results:".
4. **Headings are labels of one to five words** that name a part or a test: "The test setup",
   "The LUT/Size benchmark", "Some Caveats", "Conclusions", "Appendix: experimental setup".
5. **A number arrives with its condition in the same sentence.** "On a Kintex-7 160T, mounted on
   an Enclustra Mercury+ KX2 carrier board, the MIG controller uses 24,833 LUTs out of 101,400
   LUTs."
6. **The reason follows the result, in the same paragraph**, with an ordinary connective.
   "Reading is much faster when using the UberDDR3 controller, primarily due to its lower latency
   of 10.8 clocks vice the MIGs 27.7 clocks". What is not known is said flatly: "It's not clear
   what the rest of latency is caused by, or why it ends up so slow."
7. **The limits of the method come with a number.** "Most measurements were taken with the 240fps
   camera (4.167 ms resolution)". "Results in the tables are the results of multiple runs and are
   rounded to the nearest 10 ms to avoid the impression of false precision."
8. **Limits have their own section with a plain name** ("Some Caveats"), each one with the
   condition under which the method fails.
9. **Failures and surprises are reported as events.** "Much to my surprise, the MIG has no
   exclusive access capability."
10. **Sentences vary.** Mean 16.5 to 26 words, standard deviation 7 to 16. Between 4% and 31% of
    sentences have 30 words or more. At most 15% have 8 or fewer.
11. **Paragraphs vary.** Some are one sentence. At most 16% end on a short sentence.
12. **Absent from all five:** stat tiles, pull quotes, a slogan after a section, call-to-action
    buttons, numbered kickers.
13. **Two of the four authors now state how the text was made.** Shirriff: "AI statement: Despite
    the presence of the em dash, no AI was used in the writing of this article". Verbeure opens with
    "All words in this blog post were written by a human being." Readers of this kind look for
    that. Our notes say plainly how they were made.

## The register, in their words

- "The leading zero circuit counts the number of leading zeros to determine how much to shift." (Shirriff)
- "To keep the circuitry manageable, the leading zero shift is done in two steps." (Shirriff)
- "The 8087 went a bit overboard with special cases, however." (Shirriff)
- "On the same board, the UberDDR3 controller uses 13,105 LUTs, or 12.9% of chip's total logic resources." (Gisselquist)
- "The UberDDR3 controller is clearly cheaper than the MIG controller, since it uses 48% lower area." (Gisselquist)
- "It's not clear what the rest of latency is caused by, or why it ends up so slow." (Gisselquist)
- "Much to my surprise, the MIG has no exclusive access capability." (Gisselquist)
- "Linear regression also doesn't help when you need to measure the time interval between two pulses." (Verbeure)
- "I should test this at some point by reading out values over GPIB." (Verbeure)
- "Results in the tables are the results of multiple runs and are rounded to the nearest 10 ms to avoid the impression of false precision." (Luu)

## Checks before a note goes to the user

1. `python3 scripts/check_note.py SLUG`: every number on the built page is in the generated data.
2. `python3 scripts/prose_stats.py lint .next/server/app/model-on-chip/studies/SLUG.html --ref docs/studies/prose-reference.json`:
   the draft stays inside the range of the reference pages.
3. Three cold reads by fresh agents that know nothing of the work: where would an engineer stop,
   which claim is not supported, which sentences read as machine-written. These are automated
   checks. They are not reviews and are never called reviewers.
4. The user reads it and decides.

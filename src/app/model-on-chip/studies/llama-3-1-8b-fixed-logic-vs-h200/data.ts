/* Numbers for the Llama 3.1 8B chip study. Copied from H200_SUMMARY.md and the public README.
   Ratios are GPU / design: above 1x the chip uses less energy, or costs less, per token.
   Every figure is modelled, not measured. */

export const D = {
  designId: "llama-3.1-8b/fixed/nvfp4/w-/n3e/p-/t-/b1/c8192",
  designPoints: "1,404",
  draws: "20,000",
  seed: "20261202",
  correction: "3.90",

  energyCorrected: "24.2x",
  energyCorrectedBand: "13.4x to 39.4x",
  energyCorrectedRound: "24x",
  energyCorrectedRoundBand: "13x to 39x",

  energyRaw: "94.3x",
  energyRawBand: "52.4x to 153x",
  energyRawTail: "42.3x to 182x",
  energyRawRound: "94x",
  energyRawRoundBand: "52x to 153x",

  miEnergyCorrected: "24.6x",
  miEnergyCorrectedBand: "13.7x to 40x",
  miEnergyRaw: "95.7x",
  miEnergyRawBand: "53.2x to 156x",

  cost: "4.05x",
  costBand: "1.69x to 10.2x",
  costCheaper: "98%",
  miCost: "2.46x",
  miCostBand: "1.03x to 6.18x",
  miCostCheaper: "91%",

  h200Price: "$32,000",
  miPrice: "$20,000",
  nre: "$300 million",
  breakeven: "275",
  miBreakeven: "458",

  batch8: "31.1x",
  batch8Band: "17.4x to 49.8x",
  batch32: "17.8x",
  batch32Band: "9.9x to 28.5x",
  miBatch8: "31x",
  miBatch32: "17.5x",

  layerUs: "32.9",
  closestName: "nim18_h200x1_llama31_8b_fp8",
  closestError: "+5.1%",
  bestEngine: "1.47x",
  typicalCentral: "208x",
  bestCentral: "139x",
  fp8Central: "181x",
  h200VsMiEnergy: "1.5%",

  h200Points: "9",
  h200MedianError: "18%",
  h200WorstError: "72%",
  h200Within15: "3",
  h200Within35: "7",
  miPoints: "1",
  miError: "+240%",
  familyPoints: "35",
  familyMedianError: "18%",
  familyWorstError: "240%",
  publicMeasurements: "54",
  gateMedian: "19.8%",
  gateWorst: "240%",

  ownEnergy: "83.9x",
  ownEnergyBand: "36.6x to 134x",
  ownCost: "3.53x",
  ownCostBand: "1.35x to 8.58x",
  ownSlow: "5",
  ownSlowMedian: "−9.6%",
  int4Miss: "−72%",

  matchedEnergy: "494x",
  matchedCost: "21.2x",
  gb200Energy: "813x",
  gb200Cost: "32x",

  deepseekEnergyFrom: "13.2x",
  deepseekEnergyTo: "21.3x",
  deepseekCostFrom: "1.44x",
  deepseekCostTo: "3.88x",
  gptOssCost: "0.815x",

  logicShare: "37%",
  memoryShare: "42%",
  staticShare: "21%",
  nreShare: "93%",
  systemsAtNreShare: "1,000",
  speedFloor: "0.29x",
  specDecode: "3.5x",

  replayOutputs: "33",
  replayMinutes: "a minute",
  replayThreads: "4",

  repoHref: "REPO_URL",
  repoText: "Code and replay (link coming at launch)",
} as const;

export type BandRow = {
  name: string;
  sub: string;
  median: number;
  p10: number;
  p90: number;
  p5?: number;
  p95?: number;
  label: string;
  hi?: boolean;
};

/* Uncorrected energy uses the reported P5 to P95. The corrected rows have no P5 to P95 in the source. */
export const energyBands: BandRow[] = [
  {
    name: "H200, corrected",
    sub: "design energy × 3.90",
    median: 24.2,
    p10: 13.4,
    p90: 39.4,
    label: "24.2x",
    hi: true,
  },
  {
    name: "H200, uncorrected",
    sub: "same draws, before the factor",
    median: 94.3,
    p10: 52.4,
    p90: 153,
    p5: 42.3,
    p95: 182,
    label: "94.3x",
  },
  {
    name: "MI300X, corrected",
    sub: "pre-registered reference",
    median: 24.6,
    p10: 13.7,
    p90: 40,
    label: "24.6x",
  },
  {
    name: "MI300X, uncorrected",
    sub: "pre-registered reference",
    median: 95.7,
    p10: 53.2,
    p90: 156,
    label: "95.7x",
  },
];

export const costBands: BandRow[] = [
  {
    name: "H200",
    sub: "$32,000, sourced",
    median: 4.05,
    p10: 1.69,
    p90: 10.2,
    label: "4.05x",
    hi: true,
  },
  {
    name: "MI300X",
    sub: "$20,000, an assumption",
    median: 2.46,
    p10: 1.03,
    p90: 6.18,
    label: "2.46x",
  },
];

export const batchBands: BandRow[] = [
  {
    name: "Batch 1",
    sub: "8K context",
    median: 94.3,
    p10: 52.4,
    p90: 153,
    p5: 42.3,
    p95: 182,
    label: "94.3x",
    hi: true,
  },
  {
    name: "Batch 8",
    sub: "8K context",
    median: 31.1,
    p10: 17.4,
    p90: 49.8,
    label: "31.1x",
    hi: true,
  },
  {
    name: "Batch 32",
    sub: "8K context",
    median: 17.8,
    p10: 9.9,
    p90: 28.5,
    label: "17.8x",
    hi: true,
  },
];

export const priceRows: [string, string, string, string][] = [
  ["$25,000", "3.26x", "1.39x", "350"],
  ["$32,000", "4.13x", "1.76x", "275"],
  ["$40,000", "5.13x", "2.19x", "221"],
];

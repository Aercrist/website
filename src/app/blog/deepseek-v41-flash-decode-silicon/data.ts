/* Taken from the rendered results of Aercrist/dsv41-accel-study at d2e9d7f (README.md and
   docs/04_results.md, which that repo renders from results/*.json). Every number on the post
   comes from here. To update: re-read those two files at the new commit and change this one. */

export const D = {
  "commit": "d2e9d7f",
  "params": "552B",
  "measuredTokS": "1,740",
  "measuredB300TokS": "2,060",
  "stepMs": "3.30",
  "fixedMs": "1.85",
  "fixedShare": "56%",
  "fixedShareRange": "43% to 62%",
  "stages": 388,
  "stageUs": "4.2",
  "hbmAverage": "37%",
  "softwareTokS": "3,596",
  "softwareGain": "2.1x",
  "programGain": "61%",
  "flagGain": "7%",
  "prefetchGain": "23%",
  "chipTokS": "3,656",
  "chipGain": "2.1x",
  "chipGainRange": "1.6x to 2.3x",
  "chipVsSoftware": "1.02x",
  "roofline": "94%",
  "tpj": "1.8x",
  "tpjRange": "1.2x to 3.0x",
  "cost": "1.5x",
  "costRange": "0.9x to 2.1x",
  "chipKw": "1.87",
  "gpuKw": "3.36",
  "breakeven": "9,000",
  "breakevenToday": "3,400",
  "nre": "$300M",
  "rubinTodayGain": "35%",
  "rubinBandwidth": "2.4x",
  "rubinSoftwareGain": "2.7x",
  "rubinSoftwareTokS": "6,149",
  "hbm4TokS": "6,159",
  "hbm4Tpj": "2.67",
  "routerMatch": "256/256",
  "routerCycles": 98,
  "routerNs": 65,
  "experts": 384,
  "topK": 6,
  "scaleSimCorrection": "1.6x",
  "fpgaTokS": "1,180",
  "kvMb": "5 MB",
  "kvMs": "0.12",
  "reviewRounds": 2,
  "reviewFindings": 14,
  "refits": 10,
  "draws": 300,
  "datasheet": [
    {
      "term": "Speed for one user",
      "value": "2.1x faster",
      "line": "3,656 against a measured 1,740 tokens a second · range 1.6x to 2.3x"
    },
    {
      "term": "Tokens per joule",
      "value": "1.8x",
      "line": "against GPUs that run the same software · range 1.2x to 3.0x"
    },
    {
      "term": "Cost per million tokens",
      "value": "1.5x lower",
      "line": "against GPUs that run the same software · range 0.9x to 2.1x"
    },
    {
      "term": "The same chip with HBM4",
      "value": "6,159 tokens a second",
      "line": "3.5x the measured engine · 2.67 tokens per joule"
    }
  ],
  "speedBars": [
    {
      "name": "16x Alveo V80",
      "sub": "FPGA",
      "value": 1180,
      "label": "1,180 tok/s"
    },
    {
      "name": "4x GB300",
      "sub": "deepseek-ultrafast, measured",
      "value": 1740,
      "label": "1,740 tok/s"
    },
    {
      "name": "8x B300",
      "sub": "deepseek-ultrafast, measured",
      "value": 2060,
      "label": "2,060 tok/s"
    },
    {
      "name": "4x GB300",
      "sub": "dataflow software",
      "value": 3596,
      "label": "3,596 tok/s"
    },
    {
      "name": "4x MDA-1",
      "sub": "decode chip",
      "value": 3656,
      "hi": true,
      "label": "3,656 tok/s"
    }
  ],
  "ablationBars": [
    {
      "name": "Today",
      "sub": "calibrated model",
      "value": 1697,
      "label": "1,697 tok/s"
    },
    {
      "name": "One persistent program",
      "sub": "software",
      "value": 2736,
      "label": "2,736 tok/s"
    },
    {
      "name": "Flag hand-offs",
      "sub": "software",
      "value": 2919,
      "label": "2,919 tok/s"
    },
    {
      "name": "Weight prefetch",
      "sub": "software",
      "value": 3596,
      "label": "3,596 tok/s"
    },
    {
      "name": "MDA-1",
      "sub": "silicon",
      "value": 3656,
      "hi": true,
      "label": "3,656 tok/s"
    }
  ],
  "costBars": [
    {
      "name": "4x GB300",
      "sub": "today's engine",
      "value": 0.909,
      "label": "$0.91"
    },
    {
      "name": "4x GB300",
      "sub": "dataflow software",
      "value": 0.429,
      "label": "$0.43"
    },
    {
      "name": "4x MDA-1",
      "sub": "HBM3E",
      "value": 0.268,
      "hi": true,
      "label": "$0.27"
    },
    {
      "name": "4x MDA-1",
      "sub": "HBM4",
      "value": 0.194,
      "hi": true,
      "label": "$0.19"
    }
  ]
} as const;

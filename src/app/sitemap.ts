import type { MetadataRoute } from "next";

const SITE_URL = "https://aercrist.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/approach`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/sensing`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/deterministic-compute`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/model-on-chip`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/model-on-chip/market`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/model-on-chip/studies`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/model-on-chip/studies/llama-3-1-8b-fixed-logic-vs-h200`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/model-on-chip/studies/ternary-bonsai-27b-silicon`, changeFrequency: "yearly", priority: 0.6 },
    {
      url: `${SITE_URL}/model-on-chip/studies/ternary-bonsai-27b-silicon/presentation`,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/model-on-chip/studies/four-tpus-one-year-specialised-silicon`,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/model-on-chip/studies/deepseek-v41-flash-decode-silicon`,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/model-on-chip/studies/inkling-2-small-inner-loop-silicon`,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/press`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.4 },
  ];
}

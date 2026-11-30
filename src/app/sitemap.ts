import type { MetadataRoute } from "next";

const SITE_URL = "https://aercrist.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/blog`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/blog/ternary-bonsai-27b-silicon`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/ternary-bonsai-27b-silicon/presentation`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/blog/four-tpus-one-year-specialised-silicon`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/deepseek-v41-flash-decode-silicon`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/inkling-2-small-inner-loop-silicon`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/press`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

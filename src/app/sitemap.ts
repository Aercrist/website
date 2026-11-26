import type { MetadataRoute } from "next";

const SITE_URL = "https://aercrist.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/blog`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/blog/four-tpus-one-year-specialised-silicon`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/inkling-2-small-on-purpose-built-silicon`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/deepseek-v41-flash-decode-silicon`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/nvfp4-dot-product-lane-asap7`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/press`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

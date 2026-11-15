import type { MetadataRoute } from "next";

const SITE_URL = "https://aercrist.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/blog/deepseek-decode-headroom`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/blog/four-tpus-one-year-specialised-silicon`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/press`, changeFrequency: "yearly", priority: 0.3 },
  ];
}

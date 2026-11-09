import type { NextConfig } from "next";

// The current share card, and the older card URLs, which now serve the same image.
const SHARE_CARDS = ["/aercrist-card.jpg", "/aercrist-share.jpg", "/aercrist-og.jpg", "/og.jpg"];

// The blog has one post and no index yet, so /blog goes to the post. Replace this with an index page.
const FIRST_POST = "/blog/four-tpus-one-year-specialised-silicon";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/blog", destination: FIRST_POST, permanent: false }];
  },
  // The AI inference market map is a self-contained page in public/market.
  async rewrites() {
    return [
      { source: "/market", destination: "/market/index.html" },
      { source: "/market/", destination: "/market/index.html" },
    ];
  },
  async headers() {
    return SHARE_CARDS.map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
    }));
  },
};

export default nextConfig;

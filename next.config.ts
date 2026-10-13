import type { NextConfig } from "next";

// The current share card, and the older card URLs, which now serve the same image.
const SHARE_CARDS = ["/aercrist-card.jpg", "/aercrist-share.jpg", "/aercrist-og.jpg", "/og.jpg"];

const nextConfig: NextConfig = {
  async headers() {
    return SHARE_CARDS.map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
    }));
  },
};

export default nextConfig;

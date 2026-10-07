import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      ...["/aercrist-card.jpg", "/aercrist-leak-card.jpg"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      })),
    ];
  },
};

export default nextConfig;

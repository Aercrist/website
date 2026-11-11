import type { NextConfig } from "next";

// The current share card, and the older card URLs, which now serve the same image.
const SHARE_CARDS = ["/aercrist-card.jpg", "/aercrist-share.jpg", "/aercrist-og.jpg", "/og.jpg"];

// The blog has one post and no index yet, so /blog goes to the post. Replace this with an index page.
const FIRST_POST = "/blog/four-tpus-one-year-specialised-silicon";

const STEALTH_REDIRECTS = [
  "/about",
  "/press",
  "/press/:path*",
  "/blog",
  "/blog/:path*",
  "/market",
  "/market/:path*",
];

const nextConfig: NextConfig = {
  // Press photographs in blog posts, served through the image optimiser from each maker's newsroom.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "storage.googleapis.com", pathname: "/gweb-uniblog-publish-prod/images/**" },
      { protocol: "https", hostname: "iprsoftwaremedia.com", pathname: "/219/files/**" },
      { protocol: "https", hostname: "newsroom.amd.com", pathname: "/images/gallery/**" },
      { protocol: "https", hostname: "msftstories.thesourcemediaassets.com", pathname: "/sites/740/**" },
      { protocol: "https", hostname: "taalas.com", pathname: "/h-content/uploads/**" },
    ],
  },
  // Stealth mode (11 Nov 2026): every page but the home page goes home. The full site is on the
  // `full-site` branch; remove STEALTH_REDIRECTS to bring the pages back.
  async redirects() {
    return [
      ...STEALTH_REDIRECTS.map((source) => ({ source, destination: "/", permanent: false })),
      { source: "/blog", destination: FIRST_POST, permanent: false },
    ];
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

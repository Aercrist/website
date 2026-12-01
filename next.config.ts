import type { NextConfig } from "next";

// The current share card, and the older card URLs, which now serve the same image.
const SHARE_CARDS = ["/aercrist-card.jpg", "/aercrist-share.jpg", "/aercrist-og.jpg", "/og.jpg"];

// Pages hidden while in stealth. Empty since 15 Nov 2026: the home page is an index of every public page.
const STEALTH_REDIRECTS: string[] = [];

const STUDIES = "/model-on-chip/studies";

const nextConfig: NextConfig = {
  // Press photographs in blog posts, served through the image optimiser from each maker's newsroom.
  images: {
    // 50 for the sensing posters (src/components/sensing/SensingHero.tsx): a dithered still sits behind the text,
    // and the lower quality halves its weight without a visible difference.
    qualities: [50, 75],
    remotePatterns: [
      { protocol: "https", hostname: "storage.googleapis.com", pathname: "/gweb-uniblog-publish-prod/images/**" },
      { protocol: "https", hostname: "iprsoftwaremedia.com", pathname: "/219/files/**" },
      { protocol: "https", hostname: "newsroom.amd.com", pathname: "/images/gallery/**" },
      { protocol: "https", hostname: "msftstories.thesourcemediaassets.com", pathname: "/sites/740/**" },
      { protocol: "https", hostname: "taalas.com", pathname: "/h-content/uploads/**" },
    ],
  },
  // Stealth mode (11 Nov 2026) sent hidden pages home. The full site is on the `full-site` branch.
  async redirects() {
    return [
      ...STEALTH_REDIRECTS.map((source) => ({ source, destination: "/", permanent: false })),
      // The first Inkling 2 Small post (15 Nov 2026), replaced by the technical note on 26 Nov 2026.
      {
        source: "/blog/inkling-2-small-on-purpose-built-silicon",
        destination: `${STUDIES}/inkling-2-small-inner-loop-silicon`,
        permanent: true,
      },
      // The technical note's first URL (26 Nov 2026), renamed for sharing on 28 Nov 2026.
      {
        source: "/blog/nvfp4-dot-product-lane-asap7",
        destination: `${STUDIES}/inkling-2-small-inner-loop-silicon`,
        permanent: true,
      },
      // The Bonsai write-up's preview URL (27 Nov 2026), already linked from the study's README.
      {
        source: "/blog/ternary-bonsai-lane-asap7",
        destination: `${STUDIES}/ternary-bonsai-27b-silicon`,
        permanent: true,
      },
      // The study presentation, before the generic post redirect.
      {
        source: "/blog/ternary-bonsai-27b-silicon/presentation",
        destination: `${STUDIES}/ternary-bonsai-27b-silicon/presentation`,
        permanent: true,
      },
      {
        source: "/blog/ternary-bonsai-27b-silicon/presentation/",
        destination: `${STUDIES}/ternary-bonsai-27b-silicon/presentation`,
        permanent: true,
      },
      { source: "/blog", destination: STUDIES, permanent: true },
      { source: "/blog/", destination: STUDIES, permanent: true },
      { source: "/blog/:slug", destination: `${STUDIES}/:slug`, permanent: true },
      { source: "/blog/:slug/", destination: `${STUDIES}/:slug`, permanent: true },
      { source: "/market", destination: "/model-on-chip/market", permanent: true },
      { source: "/market/", destination: "/model-on-chip/market", permanent: true },
    ];
  },
  // The AI inference market map and the Ternary Bonsai presentation are self-contained pages in public.
  async rewrites() {
    return [
      { source: "/model-on-chip/market", destination: "/market/index.html" },
      { source: "/model-on-chip/market/", destination: "/market/index.html" },
      {
        source: "/model-on-chip/studies/ternary-bonsai-27b-silicon/presentation",
        destination: "/presentations/ternary-bonsai-27b/index.html",
      },
      {
        source: "/model-on-chip/studies/ternary-bonsai-27b-silicon/presentation/",
        destination: "/presentations/ternary-bonsai-27b/index.html",
      },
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

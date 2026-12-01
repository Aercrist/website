import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
/* The share card for this post: the night ground, the lockup, the headline and the four
   headline figures. Rendered once at build time from the post's generated data. */

import { D } from "./data";

export const alt = "We designed a decode chip for DeepSeek-V4.1-Flash";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NIGHT = "#05110d";
const MINT = "#eefdf9";
const MIST = "#b8cec6";
const ACCENT = "#01be75";
const RULE = "#203930";

const FIGURES = [
  { value: D.chipGain, label: "FASTER FOR ONE USER" },
  { value: D.tpj, label: "TOKENS PER JOULE" },
  { value: D.cost, label: "LOWER COST PER TOKEN" },
  { value: D.routerMatch, label: "ROUTER RTL MATCHES" },
];

export default async function OpengraphImage() {
  const fonts = join(process.cwd(), "src/app/model-on-chip/studies/_og");
  const [light, mono, logo] = await Promise.all([
    readFile(join(fonts, "ibm-plex-sans-latin-300-normal.woff")),
    readFile(join(fonts, "ibm-plex-mono-latin-400-normal.woff")),
    readFile(join(process.cwd(), "public/images/aercrist-logo.png")),
  ]);
  const lockup = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "56px 64px",
          background: NIGHT,
          backgroundImage:
            "linear-gradient(to right, rgba(105,205,194,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(105,205,194,0.07) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          color: MINT,
          fontFamily: "Plex",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <img src={lockup} alt="" width={123} height={48} />
          <div style={{ display: "flex", fontFamily: "PlexMono", fontSize: 18, letterSpacing: 2.5, color: MIST }}>
            AERCRIST.COM/BLOG
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "PlexMono", fontSize: 18, letterSpacing: 2.5, color: ACCENT }}>
            17 NOVEMBER 2026 · MODELED AGAINST GB300 GPUS
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              maxWidth: 1040,
              fontSize: 62,
              fontWeight: 300,
              letterSpacing: -2.1,
              lineHeight: 1.06,
            }}
          >
            We designed a decode chip for DeepSeek-V4.1-Flash
          </div>
        </div>

        <div style={{ display: "flex", borderTop: `1px solid ${RULE}`, paddingTop: 24 }}>
          {FIGURES.map((f) => (
            <div key={f.label} style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ display: "flex", fontSize: 54, fontWeight: 300, color: MINT }}>{f.value}</div>
              <div style={{ display: "flex", marginTop: 8, fontFamily: "PlexMono", fontSize: 15, letterSpacing: 1.5, color: MIST }}>
                {f.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Plex", data: light, weight: 300, style: "normal" },
        { name: "PlexMono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}

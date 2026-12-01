import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
/* The share card for this note: the night ground, the lockup, the title and one plain line that
   says what the numbers are. Rendered once at build time from the note's generated data. */

import { D } from "./data";

export const alt = "We laid out the inner loop of Thinking Machines’ Inkling 2 Small";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NIGHT = "#05110d";
const MINT = "#eefdf9";
const MIST = "#b8cec6";
const ACCENT = "#01be75";
const RULE = "#203930";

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
            TECHNICAL NOTE · 26 NOVEMBER 2026
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              maxWidth: 1040,
              fontSize: 58,
              fontWeight: 300,
              letterSpacing: -2.1,
              lineHeight: 1.06,
            }}
          >
            We laid out the inner loop of Thinking Machines’ Inkling 2 Small
          </div>
          <div style={{ display: "flex", marginTop: 18, maxWidth: 1040, fontSize: 28, fontWeight: 300, lineHeight: 1.2, opacity: 0.75 }}>
            Float versus exact accumulation in an NVFP4 dot-product block on ASAP7
          </div>
        </div>

        <div
          style={{
            display: "flex",
            borderTop: `1px solid ${RULE}`,
            paddingTop: 24,
            fontFamily: "PlexMono",
            fontSize: 20,
            letterSpacing: 1.5,
            color: MIST,
          }}
        >
          {`TWO VERSIONS AFTER ROUTING · ${D.rbPs} PS AND ${D.fbPs} PS · OPEN PREDICTIVE KIT, NO SILICON`}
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

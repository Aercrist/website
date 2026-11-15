import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/* The share card for this post: the night ground, the lockup, the headline and one decode step,
   split into waiting and weight streaming. Rendered once at build time. */

export const alt = "Half of every DeepSeek decode step is waiting. Here is how to get it back.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NIGHT = "#05110d";
const MINT = "#eefdf9";
const MIST = "#b8cec6";
const ACCENT = "#01be75";

const TEAL = "#69cdc2";

/* One 3.30 ms decode step on 4 x GB300 (Baseten's measurement), split as our model attributes it. */
const PARTS = [
  { name: "Waiting 56%", ms: 1.85, color: ACCENT },
  { name: "Weights 43%", ms: 1.42, color: TEAL },
  { name: "Math", ms: 0.02, color: MINT },
];

export default async function OpengraphImage() {
  const fonts = join(process.cwd(), "src/app/blog/_og");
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
            15 NOVEMBER 2026
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              maxWidth: 1040,
              fontSize: 60,
              fontWeight: 300,
              letterSpacing: -1.8,
              lineHeight: 1.06,
            }}
          >
            Half of every DeepSeek decode step is waiting. Here is how to get it back.
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", height: 34 }}>
            {PARTS.map((part) => (
              <div
                key={part.name}
                style={{ display: "flex", flex: `${part.ms} 0 0`, minWidth: 4, marginRight: 3, borderRadius: 3, background: part.color }}
              />
            ))}
          </div>
          <div style={{ display: "flex", marginTop: 16, fontFamily: "PlexMono", fontSize: 16, letterSpacing: 1.6 }}>
            {PARTS.slice(0, 3).map((part) => (
              <div key={part.name} style={{ display: "flex", alignItems: "center", marginRight: 36, color: MIST }}>
                <div style={{ display: "flex", width: 12, height: 12, borderRadius: 2, marginRight: 10, background: part.color }} />
                {part.name.toUpperCase()}
              </div>
            ))}
          </div>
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

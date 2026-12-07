import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/* The site's share card: the night ground, the lockup, the company line and the three tracks. Rendered once at
   build time, with the studies' share-card fonts (src/app/model-on-chip/studies/_og). Pages with their own card
   (Sensing & Autonomy, each study) override it. */

export const alt = "Aercrist: clean-sheet silicon and edge systems, shaped around one workload";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NIGHT = "#05110d";
const MINT = "#eefdf9";
const MIST = "#b8cec6";
const ACCENT = "#01be75";
const RULE = "#203930";

const TRACKS = ["Sensing & Autonomy", "Model on Chip", "Deterministic Compute"];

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
            AERCRIST.COM
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "PlexMono", fontSize: 18, letterSpacing: 2.5, color: ACCENT }}>
            CUSTOM SILICON &amp; DETERMINISTIC EDGE SYSTEMS
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              maxWidth: 1060,
              fontSize: 72,
              fontWeight: 300,
              letterSpacing: -2.1,
              lineHeight: 1.06,
            }}
          >
            Clean-sheet silicon and edge systems, shaped around one workload.
          </div>
        </div>

        <div style={{ display: "flex", borderTop: `1px solid ${RULE}`, paddingTop: 22 }}>
          {TRACKS.map((track, index) => (
            <div
              key={track}
              style={{ display: "flex", flex: 1, fontFamily: "PlexMono", fontSize: 18, letterSpacing: 1.4, color: MIST }}
            >
              <span style={{ color: ACCENT, marginRight: 12 }}>{`0${index + 1}`}</span>
              {track.toUpperCase()}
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

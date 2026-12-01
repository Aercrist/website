import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/* The share card for this post: the night ground, the lockup, the headline and the five stops of
   the specialisation spectrum. Rendered once at build time. */

export const alt = "Four TPUs in one year: Google just showed where AI silicon is going";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NIGHT = "#05110d";
const MINT = "#eefdf9";
const MIST = "#b8cec6";
const ACCENT = "#01be75";
const RULE = "#203930";

const STOPS = ["GPU", "Workload", "Role", "Architecture", "One model"];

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
            9 NOVEMBER 2026
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 20,
              maxWidth: 1040,
              fontSize: 70,
              fontWeight: 300,
              letterSpacing: -2.1,
              lineHeight: 1.06,
            }}
          >
            Four TPUs in one year: Google just showed where AI silicon is going
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {STOPS.map((stop, index) => {
              const end = index === STOPS.length - 1;
              return (
                <div key={stop} style={{ display: "flex", alignItems: "center", flex: end ? "0 0 auto" : 1 }}>
                  <div
                    style={{
                      display: "flex",
                      width: 14,
                      height: 14,
                      borderRadius: 7,
                      border: `2px solid ${end ? ACCENT : MIST}`,
                      background: end ? ACCENT : NIGHT,
                    }}
                  />
                  {end ? null : <div style={{ display: "flex", flex: 1, height: 2, background: RULE }} />}
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", marginTop: 14 }}>
            {STOPS.map((stop, index) => {
              const end = index === STOPS.length - 1;
              return (
                <div
                  key={stop}
                  style={{
                    display: "flex",
                    flex: end ? "0 0 auto" : 1,
                    fontFamily: "PlexMono",
                    fontSize: 16,
                    letterSpacing: 1.6,
                    color: end ? ACCENT : MIST,
                  }}
                >
                  {stop.toUpperCase()}
                </div>
              );
            })}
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

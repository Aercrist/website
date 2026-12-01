/* The scene palette, read from the design tokens (src/app/tokens.css) so the canvas and the page agree. The
   tokens are oklch: paint each into one pixel of a 2D canvas and read it back as sRGB (the same probe as
   src/components/home/chip-plates/engine.ts). The engine renders display-referred, so these values go straight
   into the shaders. */

export type RGB = [number, number, number];

export type Palette = {
  night: RGB;
  night3: RGB;
  rule: RGB;
  green: RGB;
  deep: RGB;
  teal: RGB;
  mint: RGB;
  mist: RGB;
  amber: RGB;
  magenta: RGB;
};

const TOKENS: Record<keyof Palette, [string, string]> = {
  night: ["--color-night", "#0b1714"],
  night3: ["--color-night-3", "#16241f"],
  rule: ["--color-night-rule", "#2a3d37"],
  green: ["--color-accent", "#00be75"],
  deep: ["--color-focus", "#00704a"],
  teal: ["--color-teal", "#6cd0c8"],
  mint: ["--color-mint", "#eefdf9"],
  mist: ["--color-mist", "#b8cec6"],
  amber: ["--color-signal-amber", "#f2a83a"],
  magenta: ["--color-signal-magenta", "#ff3d8b"],
};

export function readPalette(): Palette {
  const root = getComputedStyle(document.documentElement);
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const out = {} as Palette;
  for (const key of Object.keys(TOKENS) as (keyof Palette)[]) {
    const [name, fallback] = TOKENS[key];
    if (!probe) {
      out[key] = hex(fallback);
      continue;
    }
    probe.fillStyle = fallback;
    probe.fillStyle = root.getPropertyValue(name).trim() || fallback;
    probe.clearRect(0, 0, 1, 1);
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    out[key] = [r / 255, g / 255, b / 255];
  }
  return out;
}

function hex(value: string): RGB {
  const n = parseInt(value.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

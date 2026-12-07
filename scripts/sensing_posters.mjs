#!/usr/bin/env node
/* Makes the sensing posters: the stills shown in place of the WebGL scenes without WebGL, under reduced motion and
   until a scene starts (DESIGN.md, "Signal treatment"). Each scene is a pure function of time with seeded
   randomness, and ?poster=<slug> freezes it at its alert, so the same code always draws the same picture (though
   not byte for byte: GPUs differ, so never compare posters by bytes).

   Needs Playwright with Chromium (`npm i -g playwright && npx playwright install chromium`; Claude Code cloud
   sessions already have both) and sharp (installed with Next.js) to write WebP.

   Usage, against a running build (npm run build && npx next start -p 3100):
     node scripts/sensing_posters.mjs http://localhost:3100

   Writes public/images/sensing/hero.webp (the hero poster), og.jpg (the home share card) and <slug>.webp for each
   industry scene listed in scripts/sensing_scenes.mjs. */

import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public/images/sensing");
const base = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");

let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("Playwright is not installed. Install it with: npm i -g playwright && npx playwright install chromium");
  process.exit(1);
}
const sharp = (await import("sharp")).default;

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

async function capture(path, viewport, scale = 1, stage = ".sensing-hero__stage") {
  const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
  // A fixed tier, whatever machine runs this.
  await page.addInitScript(() => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }));
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  await page.locator(stage).scrollIntoViewIfNeeded();
  await page.waitForSelector(`${stage}[data-poster-ready]`, { timeout: 60000 });
  await page.waitForTimeout(500);
  return page;
}

await mkdir(out, { recursive: true });

// The hero poster: the scene alone, at the size of a large screen; the page crops it with object-fit, and the image
// optimiser serves smaller copies to smaller screens.
{
  const page = await capture("/sensing?poster=hero", { width: 1600, height: 900 });
  const png = await page.locator(".sensing-hero__stage").screenshot();
  await sharp(png).webp({ quality: 70, smartSubsample: true }).toFile(join(out, "hero.webp"));
  await page.close();
  console.log("wrote public/images/sensing/hero.webp");
}

// The share card: the scene and the headline, at 1200 × 630.
{
  const page = await capture("/sensing?poster=og", { width: 1200, height: 630 });
  const png = await page.locator(".sensing-hero").screenshot();
  await sharp(png).resize(1200, 630, { fit: "cover", position: "bottom" }).jpeg({ quality: 82, mozjpeg: true }).toFile(join(out, "og.jpg"));
  await page.close();
  console.log("wrote public/images/sensing/og.jpg");
}

// One still per industry scene, frozen at its alert: the industries viewer shows it until the scene runs, and
// instead of it without WebGL or under reduced motion.
const { SCENE_SLUGS } = await import("./sensing_scenes.mjs");
for (const slug of SCENE_SLUGS) {
  const page = await capture(`/sensing?poster=${slug}`, { width: 1440, height: 1000 }, 1.4, ".iv__stage");
  const png = await page.locator(".iv__stage").screenshot();
  await sharp(png).resize(1200).webp({ quality: 72, smartSubsample: true }).toFile(join(out, `${slug}.webp`));
  await page.close();
  console.log(`wrote public/images/sensing/${slug}.webp`);
}

await browser.close();

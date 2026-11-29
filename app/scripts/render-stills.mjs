// Renders transparent PNG stills of every demo piece from the parametric engine.
// Usage: node scripts/render-stills.mjs [baseUrl] [idFilter]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // run with NODE_PATH=$(npm root -g) if playwright is installed globally
import fs from "node:fs";
import path from "node:path";

const sharp = createRequire(import.meta.url)("sharp");
const base = process.argv[2] || "http://localhost:3000";
const only = process.argv[3];
const out = path.resolve("public/renders");
fs.mkdirSync(out, { recursive: true });
const ids = ["R01", "R02", "N01", "E01", "B01", "S01", "T01", "C01", "A01", "P01", "K01", "V01"];
const views = ["hero", "front", "side", "top", "macro"];
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.log("pageerror", e.message));
page.on("console", (m) => m.type() === "error" && console.log("console", m.text().slice(0, 300)));
for (const id of ids) {
  if (only && !only.split(",").includes(id)) continue;
  for (const view of views) {
    await page.goto(`${base}/render/${id}?view=${view}`);
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
    await page.waitForTimeout(700);
    const buf = await page.locator("#stage").screenshot({ omitBackground: true });
    await sharp(buf).resize(1000, 1000).webp({ quality: 86, alphaQuality: 90 }).toFile(path.join(out, `${id}-${view}.webp`));
    console.log("rendered", id, view);
  }
}
await browser.close();

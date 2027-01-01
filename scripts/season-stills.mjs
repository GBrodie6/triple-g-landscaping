/**
 * Makes the picture each season opens with: the first moment of the 3D scene, so
 * nothing changes on screen when the scene takes over. Run it again after a
 * change to year.ts, moments.ts or the lawn photo:
 *   npx -p esbuild -p playwright node scripts/season-stills.mjs
 * CHROME can point at an installed Chrome. Also prints the blurred previews.
 */
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import sharp from "sharp";

const need = createRequire(process.env.KIT || import.meta.url);
const { build } = need("esbuild");
const { chromium } = need("playwright");
const root = path.resolve(import.meta.dirname, "..");
const code = await build({
  stdin: { contents: 'export { yearScene } from "./src/components/mow/year"; export { moments } from "./src/components/mow/moments";', resolveDir: root, loader: "ts" },
  bundle: true, write: false, format: "iife", globalName: "kit",
});
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://x").pathname;
  if (url === "/") return res.end("<!doctype html><canvas id=c></canvas><script src=/kit.js></script>");
  if (url === "/kit.js") return res.end(code.outputFiles[0].text);
  try { res.end(await readFile(path.join(root, "public", url))); } catch { res.statusCode = 404; res.end(); }
}).listen(0);
await new Promise((ok) => server.once("listening", ok));
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const tiny = {};
for (const wide of [false, true]) for (const season of ["fall", "winter", "spring"]) {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${server.address().port}/`);
  const data = await page.evaluate(async ([season, wide]) => {
    const c = document.getElementById("c");
    const w = wide ? 2400 : 1500;
    const scene = await window.kit.yearScene(c, `/images/hero/lawn-cut${wide ? "-wide" : ""}.webp`, wide, !wide);
    scene.size(w, 1900, 1);
    scene.draw({ ...window.kit.moments[season](0), flakes: 0 }, { left: 0, top: 0, scale: 1 });
    return c.toDataURL("image/png");
  }, [season, wide]);
  const png = Buffer.from(data.split(",")[1], "base64");
  const name = `yard-${season}${wide ? "-wide" : ""}`;
  await writeFile(path.join(root, "public/images/hero", `${name}.webp`), await sharp(png).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toBuffer());
  const small = await sharp(png).resize(wide ? 72 : 60).webp({ quality: 50, alphaQuality: 60 }).toBuffer();
  tiny[name] = `data:image/webp;base64,${small.toString("base64")}`;
  console.log(name, small.length);
  await page.close();
}
await writeFile(path.join(root, "src/components/mow/previews.ts"), `/** Small blurred stand-ins for the season pictures. Made by scripts/season-stills.mjs. */\nexport const previews: Record<string, string> = ${JSON.stringify(tiny, null, 2)};\n`);
await browser.close();
server.close();

import { webkit, devices } from "playwright";
import { mkdirSync } from "node:fs";
mkdirSync("wkshots", { recursive: true });
const pages = process.env.PAGES.split(",");
const b = await webkit.launch();
let bad = 0;
for (const [name, w, h] of [["61", 393, 852], ["69", 440, 956]]) {
  const c = await b.newContext({ ...devices["iPhone 15"], viewport: { width: w, height: h }, deviceScaleFactor: 2, bypassCSP: true });
  for (const u of pages) {
    const g = await c.newPage();
    g.on("pageerror", (e) => { bad++; console.log("PAGEERROR", name, u, String(e).slice(0, 300)); });
    g.on("console", (m) => { if (m.type() === "error") console.log("console", name, u, m.text().slice(0, 200)); });
    await g.goto("http://localhost:3000" + u, { waitUntil: "load" });
    await g.waitForTimeout(4000);
    const H = await g.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const over = await g.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(name, u, "height", H, "overflow", over, "webgl", await g.evaluate(() => !!document.createElement("canvas").getContext("webgl2")));
    const n = u === "/" ? 9 : 2;
    for (let i = 0; i < n; i++) {
      await g.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), (H * i) / Math.max(1, n - 1));
      await g.waitForTimeout(3200);
      await g.screenshot({ path: `wkshots/${name}-${u.replace(/\W/g, "_")}-${i}.jpg`, type: "jpeg", quality: 70, scale: "css" });
    }
    await g.close();
  }
}
await b.close();
console.log("page errors:", bad);

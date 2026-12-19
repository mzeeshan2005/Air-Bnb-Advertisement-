// Visual QA: screenshots of each section + checks that the 3D canvas actually draws the photo.
import puppeteer from "puppeteer-core";
const out = process.argv[2], url = process.argv[3] || "http://localhost:4173/";
const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: "new", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();
const logs = [];
page.on("console", (m) => ["error", "warning"].includes(m.type()) && logs.push(`${m.type()}: ${m.text()}`));
page.on("pageerror", (e) => logs.push("pageerror: " + e.message));
for (const [name, w, h, mobile] of [["desktop", 1440, 900, false], ["mobile", 390, 844, true]]) {
  await page.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  await page.goto(url, { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 2500));
  const px = await page.evaluate(() => {
    const c = document.querySelector("canvas"); if (!c) return "no canvas";
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    const t = document.createElement("canvas"); t.width = c.width; t.height = c.height;
    const ctx = t.getContext("2d"); ctx.drawImage(c, 0, 0);
    const d = ctx.getImageData(0, 0, t.width, t.height).data; let sum = 0, nonEmpty = 0;
    for (let i = 0; i < d.length; i += 4 * 97) { if (d[i + 3] > 0) nonEmpty++; sum += d[i] + d[i + 1] + d[i + 2]; }
    return { size: [c.width, c.height], nonEmptySamples: nonEmpty, avg: Math.round(sum / (d.length / (4 * 97)) / 3) };
  });
  console.log(name, "canvas:", JSON.stringify(px));
  await page.screenshot({ path: `${out}/${name}_hero.png` });
  for (const id of ["walkthrough", "photos", "amenities", "reviews", "location"]) {
    await page.evaluate((id) => document.getElementById(id)?.scrollIntoView({ block: "start" }), id);
    await new Promise((r) => setTimeout(r, 1400));
    await page.screenshot({ path: `${out}/${name}_${id}.png` });
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise((r) => setTimeout(r, 1400));
  await page.screenshot({ path: `${out}/${name}_end.png` });
}
console.log(logs.length ? logs.join("\n") : "no console errors");
await browser.close();

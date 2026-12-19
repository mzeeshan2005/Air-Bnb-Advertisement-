// Proves the WebGL scene draws: hides the fallback photo under the canvas, then screenshots the hero card twice
// with the pointer at opposite sides (the two images should differ = parallax).
import puppeteer from "puppeteer-core";
const out = process.argv[2];
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto("http://localhost:4173/", { waitUntil: "networkidle0" });
await new Promise((r) => setTimeout(r, 2000));
await page.addStyleTag({ content: "img[aria-hidden]{display:none!important}" });
const card = await page.$("canvas");
const b = await card.boundingBox();
await page.mouse.move(b.x + 5, b.y + b.height / 2); await new Promise((r) => setTimeout(r, 1800));
await card.screenshot({ path: `${out}/3d_left.png` });
await page.mouse.move(b.x + b.width - 5, b.y + b.height / 2); await new Promise((r) => setTimeout(r, 1800));
await card.screenshot({ path: `${out}/3d_right.png` });
await browser.close();

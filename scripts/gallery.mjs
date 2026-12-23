#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import { launchRepo } from "../src/launch.js";
import { inspectRepo } from "../src/inspect.js";
import { renderDemo } from "../src/demo.js";
import { closeBrowser, getBrowser, renderHtmlToPng } from "../src/render.js";
import { fontFaceCss, fontStack } from "../src/fonts.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const gallery = path.join(root, "gallery");

function arg(name, fallback) {
  const index = process.argv.indexOf(name);
  if (index >= 0 && process.argv[index + 1]) return process.argv[index + 1];
  return fallback;
}

const hege = arg("--hege", "/tmp/demo-repos/hege");
const cover = arg("--cover", "/tmp/demo-repos/cover-skill");

function heroHtml(images) {
  const cards = images
    .map(
      (image) => `
      <figure>
        <img src="${pathToFileURL(image.file).href}" alt="">
        <figcaption>${image.label}</figcaption>
      </figure>`,
    )
    .join("");
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
${fontFaceCss()}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1600px; height: 980px; overflow: hidden; background: #080b11; }
.wrap { width: 1600px; height: 980px; padding: 42px 48px 36px; color: #f6f3ec; }
.kicker { font-family: ${fontStack("sans")}; letter-spacing: 0.16em; text-transform: uppercase; color: #5ec8ff; font-size: 16px; font-weight: 700; }
h1 { font-family: ${fontStack("sans")}; font-size: 64px; letter-spacing: -0.05em; margin: 10px 0 8px; }
p { font-family: ${fontStack("sans")}; font-size: 24px; color: #c9d3e2; margin-bottom: 28px; }
.grid { display: grid; grid-template-columns: 1.2fr 1fr 1fr; gap: 16px; }
figure { background: #121722; border-radius: 16px; overflow: hidden; border: 1px solid rgba(255,255,255,0.06); }
img { width: 100%; display: block; }
figcaption { font-family: ${fontStack("sans")}; font-size: 14px; padding: 8px 10px 10px; color: #c5d0df; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="kicker">repo-launch-kit</div>
    <h1>Launch assets from the repo itself</h1>
    <p>Banners, social cards, and a terminal demo, rendered locally.</p>
    <div class="grid">${cards}</div>
  </div>
</body>
</html>`;
}

function sheetHtml(title, images, width, height) {
  const cards = images
    .map(
      (image) => `
      <figure>
        <img src="${pathToFileURL(image.file).href}" alt="">
        <figcaption>${image.label}</figcaption>
      </figure>`,
    )
    .join("");
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
${fontFaceCss()}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${width}px; height: ${height}px; overflow: hidden; background: #080b11; color: #f6f3ec; }
.wrap { padding: 32px; }
h1 { font-family: ${fontStack("sans")}; font-size: 32px; margin-bottom: 18px; }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
figure { background: #121722; border-radius: 14px; overflow: hidden; border: 1px solid rgba(255,255,255,0.06); }
img { width: 100%; display: block; background: #000; }
figcaption { font-family: ${fontStack("sans")}; font-size: 13px; padding: 8px 10px; color: #c5d0df; }
</style>
</head>
<body>
  <div class="wrap">
    <h1>${title}</h1>
    <div class="grid">${cards}</div>
  </div>
</body>
</html>`;
}

async function main() {
  fs.mkdirSync(gallery, { recursive: true });
  const jobs = [
    { name: "hege", repo: hege },
    { name: "cover-skill", repo: cover },
  ];
  for (const job of jobs) {
    const out = path.join(gallery, job.name);
    fs.rmSync(out, { recursive: true, force: true });
    await launchRepo(job.repo, { out, capture: true, keepBrowser: true });
  }

  const kitMeta = inspectRepo(root);
  kitMeta.demoCommand = "node bin/repo-launch-kit.js launch ./hege --out-dir launch-kit";
  kitMeta.name = "repo-launch-kit";
  await renderDemo(kitMeta, gallery, {
    output: [
      "launch-kit/banner-launch-1280x640.png",
      "launch-kit/banner-paper-1280x640.png",
      "launch-kit/social-1280x640.png",
      "launch-kit/social-1200x630.png",
      "launch-kit/demo.gif",
      "launch-kit/launch-post.en.md",
      "launch-kit/launch-post.zh-CN.md",
    ].join("\n"),
  });

  const heroImages = [
    { file: path.join(gallery, "hege", "banner-launch-1280x640.png"), label: "hege · launch banner" },
    { file: path.join(gallery, "hege", "social-1280x640.png"), label: "hege · social card" },
    { file: path.join(gallery, "cover-skill", "banner-paper-1280x640.png"), label: "cover-skill · paper banner" },
    { file: path.join(gallery, "cover-skill", "banner-split-1280x640.png"), label: "cover-skill · split banner" },
    { file: path.join(gallery, "cover-skill", "social-1200x630.png"), label: "cover-skill · Open Graph card" },
    { file: path.join(gallery, "hege", "banner-signal-1280x640.png"), label: "hege · signal banner" },
  ];
  await renderHtmlToPng({
    html: heroHtml(heroImages),
    width: 1600,
    height: 980,
    outPath: path.join(gallery, "hero.png"),
  });

  const sheetImages = [];
  for (const name of ["hege", "cover-skill"]) {
    for (const file of fs.readdirSync(path.join(gallery, name)).filter((item) => item.endsWith(".png")).sort()) {
      sheetImages.push({ file: path.join(gallery, name, file), label: `${name} · ${file}` });
    }
  }
  const rows = Math.ceil(sheetImages.length / 3);
  const sheetHeight = 140 + rows * 310;
  await renderHtmlToPng({
    html: sheetHtml("Gallery contact sheet", sheetImages, 1500, sheetHeight),
    width: 1500,
    height: sheetHeight,
    outPath: path.join(gallery, "contact-sheet.png"),
  });

  await closeBrowser();
  process.stdout.write(`gallery written to ${gallery}\n`);
}

main().catch(async (error) => {
  await closeBrowser();
  console.error(error);
  process.exit(1);
});

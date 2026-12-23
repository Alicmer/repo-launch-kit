#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";
import { attachVisuals } from "../src/assets.js";
import { launchRepo } from "../src/launch.js";
import { inspectRepo } from "../src/inspect.js";
import { bannerHtml } from "../src/html.js";
import { renderDemo } from "../src/demo.js";
import { closeBrowser, renderHtmlToPng } from "../src/render.js";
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

if (!process.env.CHROME_PATH && fs.existsSync("/usr/bin/google-chrome")) {
  process.env.CHROME_PATH = "/usr/bin/google-chrome";
}
if (fs.existsSync("/tmp/demo-bin")) {
  process.env.PATH = `/tmp/demo-bin:${process.env.PATH}`;
}

function heroHtml(reveal) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
${fontFaceCss()}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1600px; height: 940px; overflow: hidden; background: #080b11; }
.wrap { width: 1600px; height: 940px; padding: 32px 36px 28px; color: #f6f3ec; }
.kicker { font-family: ${fontStack("sans")}; letter-spacing: 0.16em; text-transform: uppercase; color: #5ec8ff; font-size: 15px; font-weight: 700; }
h1 { font-family: ${fontStack("sans")}; font-size: 40px; letter-spacing: -0.04em; margin: 8px 0 18px; }
.reveal { width: 100%; border-radius: 16px; display: block; border: 1px solid rgba(255,255,255,0.08); }
</style>
</head>
<body>
  <div class="wrap">
    <div class="kicker">repo-launch-kit demo</div>
    <h1>The terminal demo ends on the generated image</h1>
    <img class="reveal" src="${pathToFileURL(reveal).href}" alt="">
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

  const hegeReport = path.join(hege, "hege-report");
  fs.rmSync(hegeReport, { recursive: true, force: true });
  const hegeOut = path.join(gallery, "hege");
  fs.rmSync(hegeOut, { recursive: true, force: true });
  await launchRepo(hege, {
    out: hegeOut,
    capture: true,
    keepBrowser: true,
    command: "hege report samples/acceptable.py --out hege-report",
    preview: [
      path.join(hege, "docs/report-card-pass.png"),
      path.join(hege, "docs/report-card-fail.png"),
    ].join(","),
    result: path.join(hegeReport, "hege-report.png"),
  });

  const coverOut = path.join(gallery, "cover-skill");
  fs.rmSync(coverOut, { recursive: true, force: true });
  await launchRepo(cover, {
    out: coverOut,
    capture: true,
    keepBrowser: true,
    preview: [
      path.join(cover, "gallery/templates/editorial.png"),
      path.join(cover, "gallery/templates/impact.png"),
      path.join(cover, "gallery/templates/swiss.png"),
    ].join(","),
    result: path.join(cover, "cover.png"),
  });

  const kitMeta = inspectRepo(root);
  kitMeta.name = "repo-launch-kit";
  kitMeta.owner = "Alicmer";
  kitMeta.repo = "repo-launch-kit";
  kitMeta.demoCommand = "node bin/repo-launch-kit.js launch ./hege --out-dir launch-kit";
  attachVisuals(kitMeta, {
    preview: [
      path.join(cover, "gallery/templates/editorial.png"),
      path.join(hege, "docs/report-card-pass.png"),
      path.join(cover, "gallery/templates/impact.png"),
    ].join(","),
  });
  const kitBanner = path.join(gallery, "banner-launch-1280x640.png");
  await renderHtmlToPng({
    html: bannerHtml(kitMeta, "launch", 1280, 640),
    width: 1280,
    height: 640,
    outPath: kitBanner,
  });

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
    resultImage: path.join(gallery, "hege", "banner-launch-1280x640.png"),
  });

  const reveal = path.join(gallery, "demo-reveal.png");
  await renderHtmlToPng({
    html: heroHtml(reveal),
    width: 1600,
    height: 940,
    outPath: path.join(gallery, "hero.png"),
  });

  const sheetImages = [
    { file: kitBanner, label: "repo-launch-kit · banner" },
    { file: reveal, label: "repo-launch-kit · demo reveal" },
    { file: path.join(gallery, "hege", "demo-reveal.png"), label: "hege · demo reveal" },
    { file: path.join(gallery, "cover-skill", "demo-reveal.png"), label: "cover-skill · demo reveal" },
  ];
  for (const name of ["hege", "cover-skill"]) {
    for (const file of fs.readdirSync(path.join(gallery, name)).filter((item) => item.endsWith(".png") && item !== "demo-reveal.png").sort()) {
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

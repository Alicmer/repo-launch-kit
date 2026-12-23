import { fontFaceCss, fontStack } from "./fonts.js";
import { paletteFor } from "./palette.js";
import { clampText, escapeHtml, hasCjk, visualLength } from "./util.js";

function titleSize(title, { wide = false, compact = false } = {}) {
  const n = visualLength(title);
  if (compact) {
    if (n > 22) return 52;
    if (n > 14) return 64;
    return 76;
  }
  if (wide) {
    if (n > 22) return 58;
    if (n > 14) return 70;
    return 84;
  }
  if (n > 24) return 64;
  if (n > 16) return 78;
  if (n > 10) return 92;
  return 108;
}

function chips(meta) {
  const items = [];
  if (meta.language) items.push(meta.language);
  if (meta.version) items.push(`v${meta.version}`);
  if (meta.license) items.push(meta.license);
  if (meta.cli) items.push(meta.cli);
  return items.slice(0, 4);
}

function featureList(meta, count = 3) {
  const source = meta.features?.length ? meta.features : meta.paragraphs || [];
  return source
    .slice(0, count)
    .map((item) => clampText(item.replace(/\.\.\.\s*existing code\s*\.\.\./gi, "leftover scaffold text"), 72));
}

function ownerLine(meta) {
  if (meta.owner && meta.repo) return `${meta.owner} / ${meta.repo}`;
  return meta.repo || meta.name;
}

function baseCss(width, height) {
  return `
${fontFaceCss()}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: ${width}px;
  height: ${height}px;
  overflow: hidden;
  background: #07090d;
}
.canvas {
  position: relative;
  width: ${width}px;
  height: ${height}px;
  overflow: hidden;
}
.kicker {
  font-family: ${fontStack("sans")};
  font-size: 18px;
  font-weight: 650;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.title {
  font-family: ${fontStack("sans")};
  font-weight: 760;
  letter-spacing: -0.045em;
  line-height: 0.92;
}
.title.cjk {
  font-family: ${fontStack("sans")};
  letter-spacing: 0;
  line-height: 1.05;
  font-weight: 800;
}
.tagline {
  font-family: ${fontStack("sans")};
  font-weight: 500;
  line-height: 1.28;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.chip {
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  font-family: ${fontStack("sans")};
  font-size: 16px;
  font-weight: 650;
  letter-spacing: 0.01em;
}
.mono { font-family: ${fontStack("mono")}; }
`.trim();
}

function page(width, height, css, body) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
${baseCss(width, height)}
${css}
</style>
</head>
<body>
${body}
</body>
</html>`;
}

function launchBanner(meta, width, height) {
  const palette = paletteFor(meta.name);
  const wide = height <= 520;
  const title = clampText(meta.name, wide ? 28 : 24);
  const tagline = clampText(meta.tagline || meta.description, 168);
  const cjk = hasCjk(title) || hasCjk(tagline);
  const size = titleSize(title, { wide });
  const chipHtml = chips(meta)
    .map((item) => `<span class="chip">${escapeHtml(item)}</span>`)
    .join("");
  const css = `
.canvas {
  background:
    radial-gradient(900px 520px at 88% 12%, ${palette.glow}, transparent 58%),
    radial-gradient(700px 420px at 8% 110%, rgba(255,255,255,0.05), transparent 50%),
    #0b0e14;
  color: #f6f3ec;
}
.rail {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 10px;
  background: ${palette.accent};
}
.inner {
  position: absolute;
  inset: ${wide ? "48px 64px 44px 72px" : "58px 72px 52px 78px"};
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: ${wide ? "28px" : "36px"};
  padding-right: ${wide ? "180px" : "220px"};
}
.kicker { color: ${palette.accent}; }
.title { font-size: ${size}px; max-width: ${wide ? "980px" : "1040px"}; }
.tagline {
  margin-top: ${wide ? "16px" : "22px"};
  font-size: ${wide ? "26px" : "30px"};
  color: #d5dbe6;
  max-width: ${wide ? "980px" : "920px"};
}
.row { display: flex; gap: 10px; flex-wrap: wrap; }
.chip {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.10);
  color: #f6f3ec;
}
.mark {
  position: absolute;
  right: ${wide ? "64px" : "72px"};
  top: ${wide ? "54px" : "70px"};
  width: ${wide ? "148px" : "188px"};
  height: ${wide ? "148px" : "188px"};
  border-radius: 36px;
  border: 1px solid rgba(255,255,255,0.10);
  background:
    linear-gradient(160deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02));
  display: grid;
  place-items: center;
}
.mark span {
  font-family: ${fontStack("sans")};
  font-weight: 800;
  font-size: ${wide ? "54px" : "72px"};
  color: ${palette.accent};
  letter-spacing: -0.06em;
}
`;
  const initial = escapeHtml((meta.name || "R").slice(0, 1).toUpperCase());
  const body = `
<div class="canvas">
  <div class="rail"></div>
  <div class="mark"><span>${initial}</span></div>
  <div class="inner">
    <div>
      <div class="kicker">${escapeHtml(ownerLine(meta))}</div>
      <div class="title ${cjk ? "cjk" : ""}" style="margin-top:18px">${escapeHtml(title)}</div>
      <div class="tagline">${escapeHtml(tagline)}</div>
    </div>
    <div class="row">${chipHtml}</div>
  </div>
</div>`;
  return page(width, height, css, body);
}

function paperBanner(meta, width, height) {
  const palette = paletteFor(meta.name);
  const wide = height <= 520;
  const title = clampText(meta.name, wide ? 26 : 22);
  const tagline = clampText(meta.tagline || meta.description, 168);
  const features = featureList(meta, 3);
  const size = titleSize(title, { wide });
  const css = `
.canvas { background: #f4efe6; color: #1b1814; }
.inner {
  position: absolute;
  inset: ${wide ? "46px 64px" : "56px 72px"};
  display: grid;
  grid-template-columns: 1.4fr 0.8fr;
  gap: 36px;
}
.kicker { color: #8a5a2b; }
.title {
  font-family: ${fontStack("serif")};
  font-weight: 650;
  font-size: ${size}px;
  letter-spacing: -0.03em;
  margin-top: 16px;
}
.rule { width: 72px; height: 4px; background: ${palette.accent}; margin: 22px 0; }
.tagline { font-size: ${wide ? "24px" : "28px"}; color: #3d3830; max-width: 760px; }
.panel {
  align-self: stretch;
  border-left: 1px solid rgba(27,24,20,0.12);
  padding-left: 32px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 16px;
}
.feat {
  font-family: ${fontStack("sans")};
  font-size: 18px;
  line-height: 1.35;
  color: #2b261f;
}
.meta {
  font-family: ${fontStack("sans")};
  font-size: 18px;
  font-weight: 650;
  color: #1b1814;
}
.small { color: #6d655b; font-weight: 550; font-size: 16px; }
`;
  const body = `
<div class="canvas">
  <div class="inner">
    <div>
      <div class="kicker">${escapeHtml(ownerLine(meta))}</div>
      <div class="title ${hasCjk(title) ? "cjk" : ""}">${escapeHtml(title)}</div>
      <div class="rule"></div>
      <div class="tagline">${escapeHtml(tagline)}</div>
    </div>
    <div class="panel">
      <div class="meta">${escapeHtml(meta.language || "Repository")}</div>
      <div class="small">${escapeHtml([meta.version && `Version ${meta.version}`, meta.license].filter(Boolean).join(" · ") || "Open source")}</div>
      ${features.map((item) => `<div class="feat">${escapeHtml(item)}</div>`).join("")}
      <div class="small mono">${escapeHtml(meta.cli || meta.name)}</div>
    </div>
  </div>
</div>`;
  return page(width, height, css, body);
}

function terminalBanner(meta, width, height) {
  const palette = paletteFor(meta.name);
  const wide = height <= 520;
  const title = clampText(meta.name, 24);
  const command = meta.demoCommand || `${meta.cli || meta.name} --help`;
  const tagline = clampText(meta.tagline || meta.description, 168);
  const features = featureList(meta, 3);
  const css = `
.canvas {
  background: #10141c;
  color: #e8eef7;
}
.window {
  position: absolute;
  inset: ${wide ? "36px 48px" : "48px 56px"};
  border-radius: 22px;
  background: #0b0f16;
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow: 0 30px 80px rgba(0,0,0,0.35);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.bar {
  height: 52px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  background: #141a24;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.dot { width: 12px; height: 12px; border-radius: 50%; }
.body { padding: ${wide ? "28px 32px" : "36px 40px"}; display: flex; flex-direction: column; gap: 18px; flex: 1; }
.prompt { color: ${palette.accent}; font-size: 22px; }
.cmd { color: #f4f7fb; font-size: 22px; overflow-wrap: anywhere; }
.title { font-size: ${wide ? "56px" : "68px"}; margin-top: 8px; }
.tagline { font-size: 24px; color: #b7c2d3; max-width: 980px; }
.outs { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.out { font-family: ${fontStack("mono")}; font-size: 18px; color: #8ea0b5; }
`;
  const body = `
<div class="canvas">
  <div class="window">
    <div class="bar">
      <span class="dot" style="background:#ff5f57"></span>
      <span class="dot" style="background:#febc2e"></span>
      <span class="dot" style="background:#28c840"></span>
      <span class="mono" style="margin-left:10px;color:#8b97a8;font-size:15px">${escapeHtml(meta.cli || meta.name)}</span>
    </div>
    <div class="body">
      <div class="mono"><span class="prompt">$</span> <span class="cmd">${escapeHtml(command)}</span></div>
      <div class="title ${hasCjk(title) ? "cjk" : ""}">${escapeHtml(title)}</div>
      <div class="tagline">${escapeHtml(tagline)}</div>
      <div class="outs">${features.map((item) => `<div class="out">${escapeHtml(item)}</div>`).join("")}</div>
    </div>
  </div>
</div>`;
  return page(width, height, css, body);
}

function signalBanner(meta, width, height) {
  const palette = paletteFor(meta.name);
  const wide = height <= 520;
  const title = clampText(meta.name, 22);
  const tagline = clampText(meta.tagline || meta.description, 168);
  const size = titleSize(title, { wide });
  const css = `
.canvas { background: ${palette.accent}; color: ${palette.accentInk}; }
.inner {
  position: absolute;
  inset: ${wide ? "48px 64px" : "60px 72px"};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.kicker { color: ${palette.accentInk}; opacity: 0.72; }
.title { font-size: ${Math.min(size + 6, 118)}px; max-width: 1100px; }
.tagline { font-size: ${wide ? "26px" : "30px"}; max-width: 980px; color: ${palette.accentInk}; opacity: 0.86; }
.foot {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  font-family: ${fontStack("sans")};
  font-weight: 700;
  font-size: 20px;
}
`;
  const body = `
<div class="canvas">
  <div class="inner">
    <div class="kicker">${escapeHtml(ownerLine(meta))}</div>
    <div>
      <div class="title ${hasCjk(title) ? "cjk" : ""}">${escapeHtml(title)}</div>
      <div class="tagline" style="margin-top:18px">${escapeHtml(tagline)}</div>
    </div>
    <div class="foot">
      <span>${escapeHtml(meta.language || "Open source")}</span>
      <span>${escapeHtml(meta.license || meta.cli || "")}</span>
    </div>
  </div>
</div>`;
  return page(width, height, css, body);
}

function splitBanner(meta, width, height) {
  const palette = paletteFor(meta.name);
  const wide = height <= 520;
  const title = clampText(meta.name, 20);
  const tagline = clampText(meta.tagline || meta.description, 140);
  const features = featureList(meta, 3);
  const css = `
.canvas { display: grid; grid-template-columns: 1.15fr 0.85fr; background: #0c1017; color: #f5f1e8; }
.left {
  padding: ${wide ? "48px 52px" : "60px 64px"};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.right {
  background: #141b27;
  padding: ${wide ? "48px 40px" : "60px 48px"};
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
  border-left: 1px solid rgba(255,255,255,0.06);
}
.kicker { color: ${palette.accent}; }
.title { font-size: ${wide ? "58px" : "74px"}; }
.tagline { font-size: 24px; color: #c9d2e0; margin-top: 16px; }
.feat {
  display: grid;
  grid-template-columns: 14px 1fr;
  gap: 12px;
  align-items: start;
  font-family: ${fontStack("sans")};
  font-size: 20px;
  line-height: 1.3;
  color: #e7edf6;
}
.bullet {
  width: 10px; height: 10px; border-radius: 50%;
  background: ${palette.accent};
  margin-top: 8px;
}
`;
  const featHtml = (features.length ? features : [meta.description || meta.name])
    .map((item) => `<div class="feat"><span class="bullet"></span><span>${escapeHtml(item)}</span></div>`)
    .join("");
  const body = `
<div class="canvas">
  <div class="left">
    <div class="kicker">${escapeHtml(ownerLine(meta))}</div>
    <div>
      <div class="title ${hasCjk(title) ? "cjk" : ""}">${escapeHtml(title)}</div>
      <div class="tagline">${escapeHtml(tagline)}</div>
    </div>
    <div class="mono" style="color:#93a0b3;font-size:18px">${escapeHtml(meta.cli || meta.name)}</div>
  </div>
  <div class="right">${featHtml}</div>
</div>`;
  return page(width, height, css, body);
}

export function bannerHtml(meta, style, width, height) {
  switch (style) {
    case "paper":
      return paperBanner(meta, width, height);
    case "terminal":
      return terminalBanner(meta, width, height);
    case "signal":
      return signalBanner(meta, width, height);
    case "split":
      return splitBanner(meta, width, height);
    case "launch":
    default:
      return launchBanner(meta, width, height);
  }
}

export function socialHtml(meta, width, height) {
  const palette = paletteFor(meta.name);
  const title = clampText(meta.name, 22);
  const tagline = clampText(meta.tagline || meta.description, 168);
  const features = featureList(meta, 3);
  const size = titleSize(title, { compact: height < 640 });
  const css = `
.canvas {
  background:
    radial-gradient(780px 420px at 100% 0%, ${palette.glow}, transparent 55%),
    #0b0e14;
  color: #f6f3ec;
}
.inner {
  position: absolute;
  inset: 52px 60px 48px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.top { display: flex; justify-content: space-between; align-items: center; }
.badge {
  height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.12);
  display: inline-flex;
  align-items: center;
  font-family: ${fontStack("sans")};
  font-size: 15px;
  font-weight: 650;
  color: #d5dbe6;
}
.kicker { color: ${palette.accent}; }
.title { font-size: ${size}px; margin-top: 18px; max-width: 1080px; }
.tagline { margin-top: 16px; font-size: 28px; color: #d5dbe6; max-width: 1040px; }
.features { display: flex; gap: 10px; flex-wrap: wrap; }
.feat {
  max-width: 380px;
  min-height: 72px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  font-family: ${fontStack("sans")};
  font-size: 16px;
  line-height: 1.3;
  color: #e7edf6;
}
`;
  const featHtml = features
    .map((item) => `<div class="feat">${escapeHtml(item)}</div>`)
    .join("");
  const body = `
<div class="canvas">
  <div class="inner">
    <div>
      <div class="top">
        <div class="kicker">${escapeHtml(ownerLine(meta))}</div>
        <div class="badge">${escapeHtml([meta.language, meta.license].filter(Boolean).join(" · ") || "Open source")}</div>
      </div>
      <div class="title ${hasCjk(title) || hasCjk(tagline) ? "cjk" : ""}">${escapeHtml(title)}</div>
      <div class="tagline">${escapeHtml(tagline)}</div>
    </div>
    <div class="features">${featHtml}</div>
  </div>
</div>`;
  return page(width, height, css, body);
}

export function demoHtml(meta, state) {
  const palette = paletteFor(meta.name);
  const width = 1280;
  const height = 720;
  const lines = state.lines
    .map((line) => {
      if (line.kind === "prompt") {
        return `<div class="line"><span class="ps">$</span> <span class="cmd">${escapeHtml(line.text)}</span><span class="caret">${state.caret ? "▍" : ""}</span></div>`;
      }
      return `<div class="line out">${escapeHtml(line.text)}</div>`;
    })
    .join("");
  const css = `
.canvas {
  background:
    radial-gradient(900px 500px at 80% 0%, ${palette.glow}, transparent 55%),
    #090c12;
}
.window {
  position: absolute;
  left: 70px; right: 70px; top: 58px; bottom: 58px;
  border-radius: 22px;
  overflow: hidden;
  background: #0c1118;
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow: 0 28px 70px rgba(0,0,0,0.4);
  display: flex;
  flex-direction: column;
}
.bar {
  height: 54px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  background: #141b26;
}
.dot { width: 12px; height: 12px; border-radius: 50%; }
.body {
  padding: 28px 32px;
  font-family: ${fontStack("mono")};
  font-size: 22px;
  line-height: 1.45;
  color: #e7eef8;
  white-space: pre-wrap;
  overflow: hidden;
}
.line { overflow-wrap: anywhere; }
.ps { color: ${palette.accent}; font-weight: 700; }
.cmd { color: #f7fbff; }
.out { color: #c5d0df; }
.caret { color: ${palette.accent}; }
.caption {
  position: absolute;
  left: 78px;
  bottom: 22px;
  font-family: ${fontStack("sans")};
  color: #9aa6b8;
  font-size: 16px;
  font-weight: 600;
}
`;
  const body = `
<div class="canvas">
  <div class="window">
    <div class="bar">
      <span class="dot" style="background:#ff5f57"></span>
      <span class="dot" style="background:#febc2e"></span>
      <span class="dot" style="background:#28c840"></span>
      <span class="mono" style="margin-left:10px;color:#8b97a8;font-size:15px">${escapeHtml(meta.name)} — demo</span>
    </div>
    <div class="body">${lines}</div>
  </div>
</div>`;
  return page(width, height, css, body);
}

export function sheetHtml(title, images, width, height) {
  const cells = images
    .map(
      (image) => `
      <figure>
        <img src="${escapeHtml(image.src)}" alt="">
        <figcaption>${escapeHtml(image.label)}</figcaption>
      </figure>`,
    )
    .join("");
  const css = `
.canvas { background: #0b0e14; color: #f6f3ec; padding: 36px; }
h1 {
  font-family: ${fontStack("sans")};
  font-size: 36px;
  font-weight: 760;
  letter-spacing: -0.04em;
  margin-bottom: 22px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}
figure {
  background: #121722;
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 16px;
  overflow: hidden;
}
img { width: 100%; display: block; background: #000; }
figcaption {
  font-family: ${fontStack("sans")};
  font-size: 14px;
  padding: 10px 12px 12px;
  color: #c5d0df;
}
`;
  return page(width, height, css, `<div class="canvas"><h1>${escapeHtml(title)}</h1><div class="grid">${cells}</div></div>`);
}

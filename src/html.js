import { pathToFileURL } from "node:url";
import { fontFaceCss, fontStack } from "./fonts.js";
import { paletteFor } from "./palette.js";
import { clampText, escapeHtml, hasCjk, visualLength } from "./util.js";

export const DEMO_SIZE = { width: 1280, height: 640 };

function titleSize(title, { wide = false, compact = false } = {}) {
  const n = visualLength(title);
  if (compact) {
    if (n > 22) return 48;
    if (n > 14) return 58;
    return 70;
  }
  if (wide) {
    if (n > 22) return 52;
    if (n > 14) return 64;
    return 76;
  }
  if (n > 24) return 58;
  if (n > 16) return 72;
  if (n > 10) return 86;
  return 98;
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

function fileSrc(file) {
  return file ? pathToFileURL(file).href : "";
}

function previewFiles(meta, limit = 3) {
  return (meta.preview || []).filter(Boolean).slice(0, limit);
}

function previewImgs(meta, className, limit = 3) {
  return previewFiles(meta, limit)
    .map((file, index) => `<img class="${className} p${index}" src="${escapeHtml(fileSrc(file))}" alt="">`)
    .join("");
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
  font-size: 17px;
  font-weight: 700;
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
  height: 34px;
  padding: 0 13px;
  border-radius: 999px;
  font-family: ${fontStack("sans")};
  font-size: 15px;
  font-weight: 650;
  letter-spacing: 0.01em;
}
.mono { font-family: ${fontStack("mono")}; }
img.shot { display: block; object-fit: contain; object-position: center; background: #151a24; }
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
  const tagline = clampText(meta.tagline || meta.description, 150);
  const cjk = hasCjk(title) || hasCjk(tagline);
  const size = titleSize(title, { wide });
  const previews = previewFiles(meta);
  const chipHtml = chips(meta)
    .map((item) => `<span class="chip">${escapeHtml(item)}</span>`)
    .join("");
  const features = featureList(meta, 3);
  const css = `
.canvas {
  background:
    radial-gradient(820px 480px at 92% 18%, ${palette.glow}, transparent 58%),
    radial-gradient(640px 380px at 0% 100%, rgba(255,255,255,0.05), transparent 52%),
    #090c12;
  color: #f6f3ec;
}
.rail {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 12px;
  background: ${palette.accent};
}
.copy {
  position: absolute;
  left: ${wide ? "56px" : "68px"};
  top: ${wide ? "46px" : "62px"};
  bottom: ${wide ? "40px" : "54px"};
  width: ${previews.length ? (wide ? "760px" : "680px") : (wide ? "980px" : "860px")};
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: ${wide ? "22px" : "28px"};
}
.kicker { color: ${palette.accent}; }
.title { font-size: ${size}px; }
.tagline {
  margin-top: ${wide ? "14px" : "18px"};
  font-size: ${wide ? "24px" : "28px"};
  color: #d5dbe6;
}
.row { display: flex; gap: 10px; flex-wrap: wrap; }
.chip {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.10);
  color: #f6f3ec;
}
.stack {
  position: absolute;
  right: ${wide ? "36px" : "42px"};
  top: ${wide ? "28px" : "36px"};
  width: ${wide ? "520px" : "500px"};
  height: ${wide ? "444px" : "568px"};
}
.card {
  position: absolute;
  width: ${wide ? "188px" : "214px"};
  height: ${wide ? "268px" : "318px"};
  object-fit: contain;
  object-position: center;
  border-radius: 16px;
  border: 1px solid rgba(255,255,255,0.16);
  box-shadow: 0 28px 50px rgba(0,0,0,0.48);
  background: #151a24;
}
.card.p0 { left: 8px; top: ${wide ? "88px" : "128px"}; transform: rotate(-11deg); }
.card.p1 { left: ${wide ? "150px" : "142px"}; top: ${wide ? "40px" : "64px"}; transform: rotate(2deg); z-index: 2; }
.card.p2 { left: ${wide ? "292px" : "276px"}; top: ${wide ? "108px" : "148px"}; transform: rotate(12deg); }
.fallback {
  position: absolute;
  right: 64px;
  top: ${wide ? "70px" : "90px"};
  width: 340px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.tile {
  padding: 16px 18px;
  border-radius: 16px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  font-family: ${fontStack("sans")};
  font-size: 18px;
  line-height: 1.3;
  color: #e7edf6;
}
`;
  const right = previews.length
    ? `<div class="stack">${previewImgs(meta, "card")}</div>`
    : `<div class="fallback">${features.map((item) => `<div class="tile">${escapeHtml(item)}</div>`).join("")}</div>`;
  const body = `
<div class="canvas">
  <div class="rail"></div>
  <div class="copy">
    <div>
      <div class="kicker">${escapeHtml(ownerLine(meta))}</div>
      <div class="title ${cjk ? "cjk" : ""}" style="margin-top:16px">${escapeHtml(title)}</div>
      <div class="tagline">${escapeHtml(tagline)}</div>
    </div>
    <div class="row">${chipHtml}</div>
  </div>
  ${right}
</div>`;
  return page(width, height, css, body);
}

function paperBanner(meta, width, height) {
  const palette = paletteFor(meta.name);
  const wide = height <= 520;
  const title = clampText(meta.name, wide ? 26 : 22);
  const tagline = clampText(meta.tagline || meta.description, 150);
  const features = featureList(meta, 3);
  const size = titleSize(title, { wide });
  const preview = previewFiles(meta, 1)[0] || "";
  const css = `
.canvas {
  background:
    linear-gradient(180deg, #f7f1e6 0%, #efe4d2 100%);
  color: #1b1814;
}
.frame {
  position: absolute;
  inset: 18px;
  border: 1px solid rgba(27,24,20,0.16);
}
.inner {
  position: absolute;
  inset: ${wide ? "42px 52px" : "52px 64px"};
  display: grid;
  grid-template-columns: ${preview ? "1.15fr 0.85fr" : "1.35fr 0.75fr"};
  gap: 36px;
}
.kicker { color: #8a5a2b; }
.title {
  font-family: ${fontStack("serif")};
  font-weight: 650;
  font-size: ${size}px;
  letter-spacing: -0.03em;
  margin-top: 14px;
}
.rule { width: 84px; height: 5px; background: ${palette.accent}; margin: 20px 0; }
.tagline { font-size: ${wide ? "22px" : "26px"}; color: #3d3830; }
.photo {
  align-self: center;
  justify-self: end;
  width: ${wide ? "280px" : "340px"};
  height: ${wide ? "340px" : "420px"};
  padding: 10px 10px 28px;
  background: #fffdf8;
  box-shadow: 0 18px 40px rgba(70, 48, 20, 0.18);
  transform: rotate(2.4deg);
}
.photo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  display: block;
  background: #fffdf8;
}
.panel {
  align-self: stretch;
  border-left: 1px solid rgba(27,24,20,0.14);
  padding-left: 28px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
}
.feat {
  font-family: ${fontStack("serif")};
  font-size: 20px;
  line-height: 1.35;
  color: #2b261f;
}
.meta {
  font-family: ${fontStack("sans")};
  font-size: 18px;
  font-weight: 700;
}
.small { color: #6d655b; font-weight: 550; font-size: 16px; font-family: ${fontStack("sans")}; }
`;
  const right = preview
    ? `<div class="photo"><img src="${escapeHtml(fileSrc(preview))}" alt=""></div>`
    : `<div class="panel">
        <div class="meta">${escapeHtml(meta.language || "Repository")}</div>
        <div class="small">${escapeHtml([meta.version && `Version ${meta.version}`, meta.license].filter(Boolean).join(" · ") || "Open source")}</div>
        ${features.map((item) => `<div class="feat">${escapeHtml(item)}</div>`).join("")}
      </div>`;
  const body = `
<div class="canvas">
  <div class="frame"></div>
  <div class="inner">
    <div>
      <div class="kicker">${escapeHtml(ownerLine(meta))}</div>
      <div class="title ${hasCjk(title) ? "cjk" : ""}">${escapeHtml(title)}</div>
      <div class="rule"></div>
      <div class="tagline">${escapeHtml(tagline)}</div>
      <div class="small" style="margin-top:22px">${escapeHtml([meta.language, meta.license, meta.cli].filter(Boolean).join("  ·  "))}</div>
    </div>
    ${right}
  </div>
</div>`;
  return page(width, height, css, body);
}

function terminalBanner(meta, width, height) {
  const palette = paletteFor(meta.name);
  const wide = height <= 520;
  const title = clampText(meta.name, 24);
  const command = clampText(meta.demoCommand || `${meta.cli || meta.name} --help`, wide ? 78 : 92);
  const tagline = clampText(meta.tagline || meta.description, 150);
  const features = featureList(meta, 3);
  const preview = previewFiles(meta, 1)[0] || meta.result || "";
  const css = `
.canvas { background: #0c1016; color: #e8eef7; }
.window {
  position: absolute;
  inset: ${wide ? "22px 28px" : "28px 34px"};
  border-radius: 18px;
  background: #10161f;
  border: 1px solid rgba(255,255,255,0.08);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.bar {
  height: 46px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  background: #171e29;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.dot { width: 11px; height: 11px; border-radius: 50%; }
.body {
  flex: 1;
  display: grid;
  grid-template-columns: ${preview ? "1.15fr 0.85fr" : "1fr"};
  min-height: 0;
}
.left { padding: ${wide ? "22px 26px" : "28px 32px"}; display: flex; flex-direction: column; gap: 14px; }
.prompt { color: ${palette.accent}; font-size: 18px; }
.cmd { color: #f4f7fb; font-size: 18px; overflow-wrap: anywhere; }
.title { font-size: ${wide ? "48px" : "58px"}; }
.tagline { font-size: 22px; color: #b7c2d3; }
.out { font-family: ${fontStack("mono")}; font-size: 16px; color: #8ea0b5; }
.right {
  border-left: 1px solid rgba(255,255,255,0.06);
  background: #0c1118;
  display: grid;
  place-items: center;
  padding: 18px;
}
.right img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 10px;
  box-shadow: 0 16px 36px rgba(0,0,0,0.35);
}
`;
  const body = `
<div class="canvas">
  <div class="window">
    <div class="bar">
      <span class="dot" style="background:#ff5f57"></span>
      <span class="dot" style="background:#febc2e"></span>
      <span class="dot" style="background:#28c840"></span>
      <span class="mono" style="margin-left:10px;color:#8b97a8;font-size:14px">${escapeHtml(meta.cli || meta.name)} — preview</span>
    </div>
    <div class="body">
      <div class="left">
        <div class="mono"><span class="prompt">$</span> <span class="cmd">${escapeHtml(command)}</span></div>
        <div class="title ${hasCjk(title) ? "cjk" : ""}">${escapeHtml(title)}</div>
        <div class="tagline">${escapeHtml(tagline)}</div>
        ${features.map((item) => `<div class="out">› ${escapeHtml(item)}</div>`).join("")}
      </div>
      ${preview ? `<div class="right"><img src="${escapeHtml(fileSrc(preview))}" alt=""></div>` : ""}
    </div>
  </div>
</div>`;
  return page(width, height, css, body);
}

function signalBanner(meta, width, height) {
  const palette = paletteFor(meta.name);
  const wide = height <= 520;
  const title = clampText(meta.name, 22);
  const tagline = clampText(meta.tagline || meta.description, 140);
  const size = titleSize(title, { wide });
  const previews = previewFiles(meta);
  const css = `
.canvas { background: ${palette.accent}; color: ${palette.accentInk}; }
.inner {
  position: absolute;
  left: ${wide ? "56px" : "64px"};
  right: ${wide ? "56px" : "64px"};
  top: ${wide ? "36px" : "48px"};
  bottom: ${previews.length ? (wide ? "168px" : "196px") : (wide ? "48px" : "56px")};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.kicker { color: ${palette.accentInk}; opacity: 0.7; }
.title { font-size: ${Math.min(size + 8, 112)}px; max-width: 1100px; }
.tagline { font-size: ${wide ? "24px" : "28px"}; max-width: 980px; opacity: 0.88; margin-top: 14px; }
.band {
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: ${wide ? "148px" : "176px"};
  background: #10141c;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 48px;
}
.band img {
  height: ${wide ? "116px" : "144px"};
  width: ${wide ? "116px" : "136px"};
  object-fit: contain;
  object-position: center;
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.12);
  background: #1a2030;
}
.band .label {
  margin-left: auto;
  font-family: ${fontStack("sans")};
  color: #f6f3ec;
  font-weight: 700;
  font-size: 18px;
}
.foot {
  display: flex;
  justify-content: space-between;
  font-family: ${fontStack("sans")};
  font-weight: 750;
  font-size: 20px;
}
`;
  const band = previews.length
    ? `<div class="band">${previewImgs(meta, "shot")}<div class="label">${escapeHtml(meta.cli || meta.name)}</div></div>`
    : "";
  const body = `
<div class="canvas">
  <div class="inner">
    <div class="kicker">${escapeHtml(ownerLine(meta))}</div>
    <div>
      <div class="title ${hasCjk(title) ? "cjk" : ""}">${escapeHtml(title)}</div>
      <div class="tagline">${escapeHtml(tagline)}</div>
    </div>
    ${previews.length ? "" : `<div class="foot"><span>${escapeHtml(meta.language || "Open source")}</span><span>${escapeHtml(meta.license || meta.cli || "")}</span></div>`}
  </div>
  ${band}
</div>`;
  return page(width, height, css, body);
}

function splitBanner(meta, width, height) {
  const palette = paletteFor(meta.name);
  const wide = height <= 520;
  const title = clampText(meta.name, 20);
  const tagline = clampText(meta.tagline || meta.description, 130);
  const features = featureList(meta, 3);
  const previews = previewFiles(meta);
  const css = `
.canvas { display: grid; grid-template-columns: 1.05fr 0.95fr; background: #0c1017; color: #f5f1e8; }
.left {
  padding: ${wide ? "42px 46px" : "54px 56px"};
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.right {
  background: ${palette.accent};
  color: ${palette.accentInk};
  position: relative;
  overflow: hidden;
}
.kicker { color: ${palette.accent}; }
.title { font-size: ${wide ? "54px" : "70px"}; }
.tagline { font-size: 23px; color: #c9d2e0; margin-top: 14px; }
.stack { position: absolute; inset: 0; }
.card {
  position: absolute;
  width: ${wide ? "168px" : "196px"};
  height: ${wide ? "240px" : "292px"};
  object-fit: contain;
  object-position: center;
  border-radius: 14px;
  border: 3px solid rgba(255,255,255,0.55);
  box-shadow: 0 18px 36px rgba(0,0,0,0.28);
  background: #fff;
}
.card.p0 { left: 36px; top: ${wide ? "70px" : "96px"}; transform: rotate(-8deg); }
.card.p1 { left: ${wide ? "150px" : "168px"}; top: ${wide ? "36px" : "54px"}; transform: rotate(4deg); z-index: 2; }
.card.p2 { left: ${wide ? "250px" : "292px"}; top: ${wide ? "92px" : "128px"}; transform: rotate(11deg); }
.nums {
  height: 100%;
  padding: ${wide ? "42px 36px" : "54px 44px"};
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 22px;
}
.num {
  display: grid;
  grid-template-columns: 54px 1fr;
  gap: 12px;
  align-items: start;
}
.num b {
  font-family: ${fontStack("sans")};
  font-size: 28px;
  letter-spacing: -0.04em;
}
.num span {
  font-family: ${fontStack("sans")};
  font-size: 20px;
  line-height: 1.3;
  font-weight: 650;
}
`;
  const right = previews.length
    ? `<div class="stack">${previewImgs(meta, "card")}</div>`
    : `<div class="nums">${(features.length ? features : [meta.description || meta.name])
        .map((item, index) => `<div class="num"><b>0${index + 1}</b><span>${escapeHtml(item)}</span></div>`)
        .join("")}</div>`;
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
  <div class="right">${right}</div>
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
  const tagline = clampText(meta.tagline || meta.description, 140);
  const features = featureList(meta, 3);
  const size = titleSize(title, { compact: height < 640 });
  const previews = previewFiles(meta);
  const command = clampText(meta.demoCommand || meta.cli || meta.name, 78);
  const css = `
.canvas {
  background:
    radial-gradient(720px 380px at 100% 0%, ${palette.glow}, transparent 55%),
    #0b0e14;
  color: #f6f3ec;
}
.inner {
  position: absolute;
  inset: 40px 48px 36px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;
}
.top { display: flex; justify-content: space-between; align-items: center; }
.badge {
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(255,255,255,0.12);
  display: inline-flex;
  align-items: center;
  font-family: ${fontStack("sans")};
  font-size: 14px;
  font-weight: 650;
  color: #d5dbe6;
}
.kicker { color: ${palette.accent}; }
.title { font-size: ${size}px; margin-top: 12px; max-width: 1120px; }
.tagline { margin-top: 12px; font-size: 24px; color: #d5dbe6; max-width: 1080px; }
.lower {
  display: grid;
  grid-template-columns: ${previews.length ? "1.15fr 0.85fr" : "1fr"};
  gap: 16px;
  flex: 1;
  min-height: ${height < 640 ? "250px" : "268px"};
}
.shots {
  display: flex;
  gap: 12px;
  align-items: stretch;
}
.shots img {
  flex: 1;
  width: 0;
  height: 100%;
  object-fit: contain;
  object-position: center;
  border-radius: 14px;
  border: 1px solid rgba(255,255,255,0.10);
  background: #151a24;
}
.side {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.command {
  padding: 12px 14px;
  border-radius: 12px;
  background: #121722;
  border: 1px solid rgba(255,255,255,0.08);
  font-family: ${fontStack("mono")};
  font-size: 14px;
  color: #d5dbe6;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.features {
  display: grid;
  grid-template-columns: ${previews.length ? "1fr" : "repeat(3, 1fr)"};
  gap: 10px;
  flex: 1;
}
.feat {
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  font-family: ${fontStack("sans")};
  font-size: 16px;
  line-height: 1.3;
  color: #e7edf6;
  display: flex;
  align-items: center;
}
`;
  const featHtml = features.map((item) => `<div class="feat">${escapeHtml(item)}</div>`).join("");
  const lower = previews.length
    ? `<div class="lower">
        <div class="shots">${previewImgs(meta, "shot")}</div>
        <div class="side">
          <div class="command">$ ${escapeHtml(command)}</div>
          <div class="features">${featHtml}</div>
        </div>
      </div>`
    : `<div class="lower">
        <div class="side">
          <div class="command">$ ${escapeHtml(command)}</div>
          <div class="features">${featHtml}</div>
        </div>
      </div>`;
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
    ${lower}
  </div>
</div>`;
  return page(width, height, css, body);
}

function demoLineCount(lines) {
  let n = 0;
  for (const line of lines) {
    const text = line.kind === "prompt" ? `$ ${line.text || ""}` : line.text || "";
    n += Math.max(1, Math.ceil(visualLength(text) / 48));
  }
  return n;
}

export function demoHtml(meta, state) {
  const palette = paletteFor(meta.name);
  const width = DEMO_SIZE.width;
  const height = DEMO_SIZE.height;
  const result = state.result || meta.result || "";
  const reveal = Number(state.reveal || 0);
  const showResult = Boolean(result);
  const lines = state.lines
    .map((line) => {
      if (line.kind === "prompt") {
        return `<div class="line"><span class="ps">$</span> <span class="cmd">${escapeHtml(line.text)}</span><span class="caret">${state.caret ? "▍" : ""}</span></div>`;
      }
      return `<div class="line out">${escapeHtml(line.text)}</div>`;
    })
    .join("");
  const visual = demoLineCount(state.lines);
  const termHeight = Math.min(showResult ? 584 : 520, Math.max(156, 46 + 20 + visual * 26));
  const termTop = showResult ? 28 : Math.round((height - termHeight) / 2);
  const termLeft = showResult ? 28 : 70;
  const termWidth = showResult ? 700 : 1140;
  const opacity = reveal <= 0 ? 0 : reveal === 1 ? 0.35 : reveal === 2 ? 0.72 : 1;
  const shift = reveal >= 3 ? 0 : 18;
  const css = `
.canvas {
  background:
    radial-gradient(760px 420px at 88% 8%, ${palette.glow}, transparent 55%),
    #090c12;
}
.window {
  position: absolute;
  left: ${termLeft}px;
  top: ${termTop}px;
  width: ${termWidth}px;
  height: ${termHeight}px;
  border-radius: 18px;
  overflow: hidden;
  background: #0c1118;
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow: 0 22px 50px rgba(0,0,0,0.38);
  display: flex;
  flex-direction: column;
}
.bar {
  height: 46px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  background: #141b26;
}
.dot { width: 11px; height: 11px; border-radius: 50%; }
.body {
  padding: 18px 20px 16px;
  font-family: ${fontStack("mono")};
  font-size: 17px;
  line-height: 1.42;
  color: #e7eef8;
  white-space: pre-wrap;
  overflow: hidden;
}
.line { overflow-wrap: anywhere; }
.ps { color: ${palette.accent}; font-weight: 700; }
.cmd { color: #f7fbff; }
.out { color: #c5d0df; }
.caret { color: ${palette.accent}; }
.result {
  position: absolute;
  right: 28px;
  top: 28px;
  width: 500px;
  height: 584px;
  border-radius: 18px;
  background: #121722;
  border: 1px solid rgba(255,255,255,0.08);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  opacity: ${showResult ? 1 : 0};
}
.result .label {
  height: 42px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  font-family: ${fontStack("sans")};
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #9aa6b8;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}
.result .stage {
  flex: 1;
  display: grid;
  place-items: center;
  padding: 16px;
  background:
    linear-gradient(180deg, rgba(255,255,255,0.03), transparent);
}
.result img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 10px;
  box-shadow: 0 16px 36px rgba(0,0,0,0.35);
  opacity: ${opacity};
  transform: translateY(${shift}px);
}
.placeholder {
  font-family: ${fontStack("sans")};
  color: #6f7c8e;
  font-size: 16px;
  font-weight: 650;
}
`;
  const resultPanel = showResult
    ? `<div class="result">
        <div class="label">result</div>
        <div class="stage">
          ${reveal > 0 ? `<img src="${escapeHtml(fileSrc(result))}" alt="">` : `<div class="placeholder">waiting for output</div>`}
        </div>
      </div>`
    : "";
  const body = `
<div class="canvas">
  <div class="window">
    <div class="bar">
      <span class="dot" style="background:#ff5f57"></span>
      <span class="dot" style="background:#febc2e"></span>
      <span class="dot" style="background:#28c840"></span>
      <span class="mono" style="margin-left:10px;color:#8b97a8;font-size:14px">${escapeHtml(meta.name)} — demo</span>
    </div>
    <div class="body">${lines}</div>
  </div>
  ${resultPanel}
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

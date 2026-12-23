import path from "node:path";
import { pathToFileURL } from "node:url";
import { FONT_DIR } from "./paths.js";

function href(file) {
  return pathToFileURL(path.join(FONT_DIR, file)).href;
}

export function fontFaceCss() {
  return `
@font-face {
  font-family: "Inter Variable";
  src: url("${href("InterVariable.ttf")}") format("truetype");
  font-weight: 100 900;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "Fraunces";
  src: url("${href("Fraunces-Variable.ttf")}") format("truetype");
  font-weight: 100 900;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "JetBrains Mono";
  src: url("${href("JetBrainsMono-Regular.ttf")}") format("truetype");
  font-weight: 400;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "JetBrains Mono";
  src: url("${href("JetBrainsMono-Bold.ttf")}") format("truetype");
  font-weight: 700;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "Noto Sans SC";
  src: url("${href("NotoSansSC-Variable.ttf")}") format("truetype");
  font-weight: 100 900;
  font-style: normal;
  font-display: block;
}
`.trim();
}

export function fontStack(kind = "sans") {
  if (kind === "serif") return `"Fraunces", "Noto Sans SC", "Inter Variable", serif`;
  if (kind === "mono") return `"JetBrains Mono", "Noto Sans SC", ui-monospace, monospace`;
  return `"Inter Variable", "Noto Sans SC", sans-serif`;
}

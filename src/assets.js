import fs from "node:fs";
import path from "node:path";
import { exists } from "./util.js";

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);

function isImage(file) {
  return IMAGE_EXT.has(path.extname(file).toLowerCase());
}

function walkImages(dir, depth, out) {
  if (depth > 3 || !exists(dir)) return;
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "launch-kit") continue;
      walkImages(full, depth + 1, out);
      continue;
    }
    if (!isImage(entry.name)) continue;
    if (/contact-sheet|favicon|icon-|sprite|demo-reveal/i.test(entry.name)) continue;
    out.push(full);
  }
}

function previewScore(file) {
  const name = path.basename(file).toLowerCase();
  if (/report-card-pass|cover\.png|editorial|impact|swiss/.test(name)) return 0;
  if (/report-card|template|preview|hero/.test(name)) return 1;
  if (/fail/.test(name)) return 3;
  return 2;
}

export function parseImageList(value, root) {
  if (!value || value === true) return [];
  const files = String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => path.resolve(root, item));
  for (const file of files) {
    if (!exists(file) || !isImage(file)) {
      throw new Error(`Preview image not found: ${file}`);
    }
  }
  return files;
}

export function findPreviewImages(root, limit = 3) {
  const found = [];
  for (const folder of ["gallery/templates", "gallery", "docs", "examples", "samples"]) {
    walkImages(path.join(root, folder), 0, found);
  }
  const unique = [];
  const seen = new Set();
  const ranked = found.slice().sort((a, b) => previewScore(a) - previewScore(b) || a.localeCompare(b));
  for (const file of ranked) {
    const key = path.basename(file).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(file);
    if (unique.length >= limit) break;
  }
  return unique;
}

function firstPng(dir) {
  if (!exists(dir) || !fs.statSync(dir).isDirectory()) return "";
  const names = fs.readdirSync(dir).filter((name) => name.toLowerCase().endsWith(".png"));
  const preferred = names.find((name) => /report|cover|result|card/i.test(name)) || names[0];
  return preferred ? path.join(dir, preferred) : "";
}

function commandOutputPath(command, root) {
  const match = String(command || "").match(/--out(?:-dir)?(?:=|\s+)(\S+)/);
  if (!match) return "";
  const target = path.resolve(root, match[1].replace(/['"]/g, ""));
  if (exists(target) && isImage(target)) return target;
  const nested = firstPng(target);
  if (nested) return nested;
  if (!path.extname(target) && exists(`${target}.png`)) return `${target}.png`;
  return "";
}

function stdoutImage(text, root) {
  const matches = String(text || "").match(/(?:wrote\s+)?[\w./-]+\.(?:png|jpe?g|webp)/gi) || [];
  for (const item of matches) {
    const cleaned = item.replace(/^wrote\s+/i, "").trim();
    const file = path.resolve(root, cleaned);
    if (exists(file) && isImage(file)) return file;
  }
  return "";
}

export function findResultImage(meta, options = {}) {
  if (options.result) {
    const file = path.resolve(meta.root, options.result);
    if (!exists(file) || !isImage(file)) {
      throw new Error(`Result image not found: ${options.result}`);
    }
    return file;
  }
  const fromCommand = commandOutputPath(options.command || meta.demoCommand, meta.root);
  if (fromCommand) return fromCommand;
  const fromStdout = stdoutImage(options.output, meta.root);
  if (fromStdout) return fromStdout;

  const guesses = [
    "hege-report/hege-report.png",
    "cover.png",
    "docs/report-card-pass.png",
    "docs/report-card.png",
    "gallery/hero.png",
  ];
  for (const guess of guesses) {
    const file = path.join(meta.root, guess);
    if (exists(file)) return file;
  }

  const docs = path.join(meta.root, "docs");
  if (exists(docs)) {
    const card = fs
      .readdirSync(docs)
      .find((name) => /report|card|preview/i.test(name) && name.toLowerCase().endsWith(".png") && !/fail/i.test(name));
    if (card) return path.join(docs, card);
  }
  return "";
}

export function attachVisuals(meta, options = {}) {
  const preview = parseImageList(options.preview, meta.root);
  meta.preview = preview.length ? preview : findPreviewImages(meta.root, 3);
  meta.result = findResultImage(meta, options);
  return meta;
}

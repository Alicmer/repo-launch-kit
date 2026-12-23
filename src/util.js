import fs from "node:fs";

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function readText(file) {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return "";
  }
}

export function exists(file) {
  try {
    fs.accessSync(file);
    return true;
  } catch {
    return false;
  }
}

export function stripMarkdown(text) {
  return String(text ?? "")
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function hasCjk(text) {
  return /[\u3400-\u9fff]/.test(String(text ?? ""));
}

export function visualLength(text) {
  let n = 0;
  for (const ch of String(text ?? "")) {
    n += /[\u3400-\u9fff]/.test(ch) ? 1.7 : 1;
  }
  return n;
}

export function clampText(text, max) {
  const value = String(text ?? "").trim();
  if (visualLength(value) <= max) return value;
  let out = "";
  for (const ch of value) {
    if (visualLength(out + ch) > max - 1) break;
    out += ch;
  }
  const trimmed = out.trim();
  const breakAt = Math.max(trimmed.lastIndexOf(" "), trimmed.lastIndexOf("，"), trimmed.lastIndexOf("、"), trimmed.lastIndexOf("—"));
  const safe = breakAt >= Math.floor(trimmed.length * 0.6) ? trimmed.slice(0, breakAt) : trimmed;
  return `${safe.trim()}…`;
}

export function firstSentence(text) {
  const value = String(text ?? "").trim();
  const match = value.match(/^(.+?[.!?。！？])(?:\s|$)/);
  return (match ? match[1] : value).trim();
}

export function pngSize(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 24) {
    throw new Error("Not a PNG buffer");
  }
  if (buffer.toString("ascii", 1, 4) !== "PNG") {
    throw new Error("Not a PNG file");
  }
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

export function parseSize(value, fallback = "1280x640") {
  const raw = String(value || fallback).toLowerCase();
  const match = raw.match(/^(\d+)x(\d+)$/);
  if (!match) throw new Error(`Invalid size "${value}". Use WIDTHxHEIGHT.`);
  return { width: Number(match[1]), height: Number(match[2]), id: `${match[1]}x${match[2]}` };
}

export function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

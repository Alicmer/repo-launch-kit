const PALETTES = [
  { id: "tide", accent: "#3EE0C5", accentInk: "#04221C", glow: "rgba(62, 224, 197, 0.28)" },
  { id: "amber", accent: "#F0B429", accentInk: "#2A1C04", glow: "rgba(240, 180, 41, 0.28)" },
  { id: "coral", accent: "#FF6B57", accentInk: "#2A0C08", glow: "rgba(255, 107, 87, 0.28)" },
  { id: "iris", accent: "#8B9CFF", accentInk: "#10142E", glow: "rgba(139, 156, 255, 0.30)" },
  { id: "lime", accent: "#B6F25C", accentInk: "#142006", glow: "rgba(182, 242, 92, 0.26)" },
  { id: "sky", accent: "#5EC8FF", accentInk: "#062033", glow: "rgba(94, 200, 255, 0.28)" },
];

export function paletteFor(name) {
  const text = String(name || "repo");
  let hash = 0;
  for (const ch of text) hash = (hash * 33 + ch.charCodeAt(0)) >>> 0;
  return PALETTES[hash % PALETTES.length];
}

export function hexLuminance(hex) {
  const raw = hex.replace("#", "");
  const n = Number.parseInt(raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

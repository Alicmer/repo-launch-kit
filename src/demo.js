import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { demoHtml } from "./html.js";
import { getBrowser } from "./render.js";
import { clampText } from "./util.js";

function runCapture(command, cwd) {
  const result = spawnSync(command, {
    cwd,
    shell: true,
    encoding: "utf8",
    timeout: 20000,
    env: { ...process.env, NO_COLOR: "1", TERM: "dumb" },
  });
  const text = `${result.stdout || ""}${result.stderr || ""}`
    .replace(/\u001b\[[0-9;]*m/g, "")
    .replaceAll(`${cwd}/`, "")
    .replaceAll(cwd, ".")
    .trim();
  return {
    ok: result.status === 0 || Boolean(text),
    status: result.status,
    text,
  };
}

function fallbackOutput(meta) {
  const lines = [];
  if (meta.description) lines.push(meta.description);
  for (const feature of (meta.features || []).slice(0, 4)) lines.push(`- ${feature}`);
  if (!lines.length) lines.push(`${meta.name} is ready.`);
  return lines.join("\n");
}

export function buildTranscript(meta, options = {}) {
  const command = options.command || meta.demoCommand || `${meta.cli || meta.name} --help`;
  let output = options.output || "";
  let source = "readme";
  if (!output && options.capture) {
    const captured = runCapture(command, meta.root);
    if (captured.text) {
      output = captured.text;
      source = "captured";
    }
  }
  if (!output) output = fallbackOutput(meta);
  const outLines = output
    .split("\n")
    .map((line) => line.replace(/\t/g, "  "))
    .filter((line, index, all) => !(line === "" && all[index - 1] === ""))
    .slice(0, 12)
    .map((line) => clampText(line, 78));
  return { command, outLines, source };
}

function framesFor(transcript) {
  const frames = [];
  const typed = [];
  frames.push({ lines: [{ kind: "prompt", text: "" }], caret: true, hold: 4 });
  const command = transcript.command;
  for (let i = 1; i <= command.length; i += 2) {
    typed[0] = command.slice(0, i);
    frames.push({ lines: [{ kind: "prompt", text: typed[0] }], caret: true, hold: 1 });
  }
  frames.push({ lines: [{ kind: "prompt", text: command }], caret: false, hold: 6 });
  const shown = [{ kind: "prompt", text: command }];
  for (const line of transcript.outLines) {
    shown.push({ kind: "out", text: line });
    frames.push({ lines: shown.map((item) => ({ ...item })), caret: false, hold: 2 });
  }
  frames.push({ lines: shown.map((item) => ({ ...item })), caret: false, hold: 14 });
  return frames;
}

function encode(framesDir, outBase, fps) {
  const gif = `${outBase}.gif`;
  const mp4 = `${outBase}.mp4`;
  const pattern = path.join(framesDir, "f%04d.png");
  const gifRun = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-framerate",
      String(fps),
      "-i",
      pattern,
      "-vf",
      "scale=960:-2:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=160:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3",
      gif,
    ],
    { encoding: "utf8" },
  );
  if (gifRun.status !== 0) {
    throw new Error(`ffmpeg gif failed: ${gifRun.stderr || gifRun.stdout}`);
  }
  const mp4Run = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-framerate",
      String(fps),
      "-i",
      pattern,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-crf",
      "20",
      mp4,
    ],
    { encoding: "utf8" },
  );
  if (mp4Run.status !== 0) {
    throw new Error(`ffmpeg mp4 failed: ${mp4Run.stderr || mp4Run.stdout}`);
  }
  return { gif, mp4 };
}

export async function renderDemo(meta, outDir, options = {}) {
  const transcript = buildTranscript(meta, options);
  const frames = framesFor(transcript);
  const framesDir = fs.mkdtempSync(path.join(os.tmpdir(), "rlk-demo-"));
  const browser = await getBrowser();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  let index = 0;
  try {
    for (const frame of frames) {
      const html = demoHtml(meta, frame);
      const file = path.join(framesDir, "page.html");
      fs.writeFileSync(file, html);
      await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      for (let h = 0; h < frame.hold; h += 1) {
        const shot = path.join(framesDir, `f${String(index).padStart(4, "0")}.png`);
        await page.screenshot({ path: shot, type: "png" });
        index += 1;
      }
    }
  } finally {
    await page.close();
  }
  fs.mkdirSync(outDir, { recursive: true });
  const encoded = encode(framesDir, path.join(outDir, "demo"), options.fps || 12);
  fs.writeFileSync(
    path.join(outDir, "demo-transcript.txt"),
    [`$ ${transcript.command}`, ...transcript.outLines, "", `source: ${transcript.source}`, ""].join("\n"),
  );
  fs.rmSync(framesDir, { recursive: true, force: true });
  return { ...encoded, transcript };
}

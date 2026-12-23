import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { attachVisuals, findPreviewImages, findResultImage } from "../src/assets.js";
import { bannerHtml, demoHtml, socialHtml } from "../src/html.js";
import { inspectRepo } from "../src/inspect.js";

const fixture = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", "mini-cli");

function writePng(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const buf = Buffer.alloc(24);
  buf.write("PNG", 1, "ascii");
  buf.writeUInt32BE(8, 16);
  buf.writeUInt32BE(8, 20);
  fs.writeFileSync(file, buf);
}

test("preview and result images can be passed or auto-detected", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rlk-assets-"));
  writePng(path.join(root, "docs", "report-card-pass.png"));
  writePng(path.join(root, "gallery", "templates", "editorial.png"));
  writePng(path.join(root, "cover.png"));
  const previews = findPreviewImages(root, 3);
  assert.ok(previews.some((file) => file.endsWith("editorial.png")));
  const meta = { root, demoCommand: "tool render --out cover.png" };
  assert.equal(findResultImage(meta, { command: meta.demoCommand }), path.join(root, "cover.png"));
  assert.equal(findResultImage(meta, { result: "docs/report-card-pass.png" }), path.join(root, "docs", "report-card-pass.png"));
  attachVisuals(meta, { preview: "gallery/templates/editorial.png", result: "cover.png" });
  assert.equal(meta.preview.length, 1);
  assert.equal(meta.result, path.join(root, "cover.png"));
});

test("banner, social, and demo HTML include preview and result images", () => {
  const meta = inspectRepo(fixture);
  const image = path.join(fixture, "README.md");
  meta.preview = [path.join("/tmp", "preview-a.png")];
  meta.result = "/tmp/result.png";
  const banner = bannerHtml(meta, "launch", 1280, 640);
  const social = socialHtml(meta, 1280, 640);
  const demo = demoHtml(meta, {
    lines: [{ kind: "prompt", text: "lantern index ./notes" }],
    caret: false,
    reveal: 3,
    result: meta.result,
  });
  assert.match(banner, /preview-a\.png/);
  assert.match(social, /preview-a\.png/);
  assert.match(demo, /result\.png/);
  assert.match(demo, /waiting for output|result/);
  assert.equal(image.endsWith("README.md"), true);
});

import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { inspectRepo } from "../src/inspect.js";
import { englishPost, chinesePost } from "../src/posts.js";
import { bannerHtml, socialHtml } from "../src/html.js";
import { pngSize } from "../src/util.js";

const fixture = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", "mini-cli");

test("inspect reads README, package metadata, and language", () => {
  const meta = inspectRepo(fixture);
  assert.equal(meta.name, "lantern");
  assert.equal(meta.version, "0.3.1");
  assert.equal(meta.language, "Python");
  assert.equal(meta.cli, "lantern");
  assert.equal(meta.license, "MIT");
  assert.match(meta.tagline, /local search index/i);
  assert.equal(meta.demoCommand, "lantern index ./notes");
  assert.ok(meta.features.length >= 2);
});

test("posts stay drafts in English and Chinese", () => {
  const meta = inspectRepo(fixture);
  const en = englishPost(meta);
  const zh = chinesePost(meta);
  assert.match(en, /draft only/i);
  assert.match(en, /Do not post/);
  assert.match(zh, /仅草稿/);
  assert.match(zh, /不要自动发布/);
  assert.match(zh, /lantern/);
});

test("banner and social HTML include the project name and bundled fonts", () => {
  const meta = inspectRepo(fixture);
  const banner = bannerHtml(meta, "launch", 1280, 640);
  const social = socialHtml(meta, 1200, 630);
  assert.match(banner, /lantern/);
  assert.match(banner, /Inter Variable/);
  assert.match(banner, /Noto Sans SC/);
  assert.match(social, /lantern/);
  assert.match(social, /1200px/);
});

test("pngSize reads a PNG header", () => {
  const buf = Buffer.alloc(24);
  buf.write("PNG", 1, "ascii");
  buf.writeUInt32BE(1280, 16);
  buf.writeUInt32BE(640, 20);
  assert.deepEqual(pngSize(buf), { width: 1280, height: 640 });
});

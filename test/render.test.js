import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { bannerHtml } from "../src/html.js";
import { inspectRepo } from "../src/inspect.js";
import { closeBrowser, renderHtmlToPng } from "../src/render.js";
import { pngSize } from "../src/util.js";

const fixture = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", "mini-cli");

test("renders a 1280x640 banner PNG", async () => {
  const meta = inspectRepo(fixture);
  const out = path.join(os.tmpdir(), "rlk-banner-test.png");
  try {
    await renderHtmlToPng({
      html: bannerHtml(meta, "launch", 1280, 640),
      width: 1280,
      height: 640,
      outPath: out,
    });
    const size = pngSize(fs.readFileSync(out));
    assert.deepEqual(size, { width: 1280, height: 640 });
    assert.ok(fs.statSync(out).size > 8000);
  } finally {
    await closeBrowser();
  }
});

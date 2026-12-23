import fs from "node:fs";
import path from "node:path";
import { findPreviewImages, findResultImage, parseImageList } from "./assets.js";
import { renderDemo } from "./demo.js";
import { bannerHtml, socialHtml } from "./html.js";
import { inspectRepo } from "./inspect.js";
import { BANNER_STYLES } from "./paths.js";
import { chinesePost, englishPost } from "./posts.js";
import { closeBrowser, renderHtmlToPng } from "./render.js";
import { ensureDir, parseSize } from "./util.js";

export async function launchRepo(repoPath, options = {}) {
  const meta = inspectRepo(repoPath);
  if (options.title) meta.name = options.title;
  if (options.tagline) meta.tagline = options.tagline;
  if (options.command) meta.demoCommand = options.command;
  const preview = parseImageList(options.preview, meta.root);
  meta.preview = preview.length ? preview : findPreviewImages(meta.root, 3);
  meta.result = "";
  const outDir = path.resolve(options.out || path.join(meta.root, "launch-kit"));
  ensureDir(outDir);

  const bannerSize = parseSize(options.bannerSize || "1280x640");
  const styles = options.styles?.length ? options.styles : BANNER_STYLES;
  const written = [];

  try {
    if (options.demo !== false) {
      const demo = await renderDemo(meta, outDir, {
        capture: Boolean(options.capture),
        command: options.command,
        result: options.result,
        output: options.output,
      });
      written.push(demo.gif, demo.mp4, path.join(outDir, "demo-transcript.txt"));
      if (demo.reveal && fs.existsSync(demo.reveal)) written.push(demo.reveal);
      if (demo.result) meta.result = demo.result;
    } else {
      meta.result = findResultImage(meta, options);
    }

    for (const style of styles) {
      const file = path.join(outDir, `banner-${style}-${bannerSize.id}.png`);
      await renderHtmlToPng({
        html: bannerHtml(meta, style, bannerSize.width, bannerSize.height),
        width: bannerSize.width,
        height: bannerSize.height,
        outPath: file,
      });
      written.push(file);
    }

    if (options.wideBanner !== false) {
      const file = path.join(outDir, "banner-launch-1500x500.png");
      await renderHtmlToPng({
        html: bannerHtml(meta, "launch", 1500, 500),
        width: 1500,
        height: 500,
        outPath: file,
      });
      written.push(file);
    }

    for (const sizeId of ["1280x640", "1200x630"]) {
      const size = parseSize(sizeId);
      const file = path.join(outDir, `social-${sizeId}.png`);
      await renderHtmlToPng({
        html: socialHtml(meta, size.width, size.height),
        width: size.width,
        height: size.height,
        outPath: file,
      });
      written.push(file);
    }

    const enPath = path.join(outDir, "launch-post.en.md");
    const zhPath = path.join(outDir, "launch-post.zh-CN.md");
    fs.writeFileSync(enPath, englishPost(meta));
    fs.writeFileSync(zhPath, chinesePost(meta));
    written.push(enPath, zhPath);

    const metaPath = path.join(outDir, "metadata.json");
    fs.writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
    written.push(metaPath);
  } finally {
    if (options.keepBrowser !== true) await closeBrowser();
  }

  return { meta, outDir, written };
}

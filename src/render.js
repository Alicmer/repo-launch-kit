import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { pngSize } from "./util.js";

let browserPromise;

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  return candidates.find((file) => fs.existsSync(file));
}

export async function getBrowser() {
  if (!browserPromise) {
    const executablePath = chromePath();
    browserPromise = chromium.launch({
      headless: true,
      executablePath,
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"],
    });
  }
  return browserPromise;
}

export async function closeBrowser() {
  if (!browserPromise) return;
  const browser = await browserPromise;
  browserPromise = null;
  await browser.close();
}

export async function renderHtmlToPng({ html, width, height, outPath }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rlk-"));
  const file = path.join(dir, "index.html");
  fs.writeFileSync(file, html);
  const browser = await getBrowser();
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  try {
    await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.onload = resolve;
                img.onerror = resolve;
              }),
        ),
      );
    });
    await page.waitForTimeout(40);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    await page.screenshot({ path: outPath, type: "png" });
  } finally {
    await page.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const size = pngSize(fs.readFileSync(outPath));
  if (size.width !== width || size.height !== height) {
    throw new Error(`Rendered ${outPath} at ${size.width}x${size.height}, expected ${width}x${height}`);
  }
  return outPath;
}

export async function withPage(width, height, fn) {
  const browser = await getBrowser();
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  try {
    return await fn(page);
  } finally {
    await page.close();
  }
}

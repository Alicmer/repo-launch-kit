import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

export const ROOT = path.resolve(here, "..");
export const FONT_DIR = path.join(ROOT, "fonts");
export const VERSION = "0.1.0";

export const BANNER_STYLES = ["launch", "paper", "terminal", "signal", "split"];

export const SIZES = {
  "1280x640": { width: 1280, height: 640 },
  "1500x500": { width: 1500, height: 500 },
  "1200x630": { width: 1200, height: 630 },
};

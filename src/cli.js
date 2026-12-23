import path from "node:path";
import { attachVisuals } from "./assets.js";
import { inspectRepo } from "./inspect.js";
import { launchRepo } from "./launch.js";
import { BANNER_STYLES, VERSION } from "./paths.js";
import { bannerHtml, socialHtml } from "./html.js";
import { closeBrowser, renderHtmlToPng } from "./render.js";
import { renderDemo } from "./demo.js";
import { englishPost, chinesePost } from "./posts.js";
import { parseSize } from "./util.js";
import fs from "node:fs";

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--") {
      args._.push(...argv.slice(i + 1));
      break;
    }
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        args[key] = true;
      } else {
        args[key] = next;
        i += 1;
      }
    } else {
      args._.push(token);
    }
  }
  return args;
}

function help() {
  return `repo-launch-kit ${VERSION}

Read a local repository and generate launch visuals. Nothing is posted.

Usage:
  repo-launch-kit inspect [repo]
  repo-launch-kit banner [repo] [--style launch] [--size 1280x640] [--preview a.png,b.png] [--out banner.png]
  repo-launch-kit social [repo] [--size 1280x640|1200x630] [--preview a.png,b.png] [--out social.png]
  repo-launch-kit demo [repo] [--out-dir out] [--capture] [--result path.png]
  repo-launch-kit posts [repo] [--out-dir out]
  repo-launch-kit launch [repo] [--out-dir out] [--capture] [--preview a.png,b.png] [--result path.png]
  repo-launch-kit styles

Styles: ${BANNER_STYLES.join(", ")}
Banner sizes: 1280x640, 1500x500
Social sizes: 1280x640, 1200x630

--preview puts the project's own images on banners and social cards.
--result is the image revealed at the end of the demo GIF.
If those flags are omitted, obvious gallery, docs, and --out images are used.
--capture runs the demo command in the target repo and uses its real output.
Leave it off unless you trust that repository.
`;
}

function repoArg(args) {
  return path.resolve(args._[1] || ".");
}

function visualOptions(args) {
  return {
    preview: args.preview,
    result: args.result,
    command: args.command,
  };
}

export async function main(argv) {
  const args = parseArgs(argv);
  const command = args._[0] || "help";
  if (command === "help" || args.help || command === "--help") {
    process.stdout.write(help());
    return;
  }
  if (command === "version" || args.version) {
    process.stdout.write(`${VERSION}\n`);
    return;
  }
  if (command === "styles") {
    process.stdout.write(`${BANNER_STYLES.join("\n")}\n`);
    return;
  }

  if (command === "inspect") {
    const meta = inspectRepo(repoArg(args));
    process.stdout.write(`${JSON.stringify(meta, null, 2)}\n`);
    return;
  }

  if (command === "banner") {
    const meta = inspectRepo(repoArg(args));
    attachVisuals(meta, visualOptions(args));
    const style = args.style || "launch";
    if (!BANNER_STYLES.includes(style)) throw new Error(`Unknown style "${style}"`);
    const size = parseSize(args.size || "1280x640");
    const out = path.resolve(args.out || `banner-${style}-${size.id}.png`);
    try {
      await renderHtmlToPng({
        html: bannerHtml(meta, style, size.width, size.height),
        width: size.width,
        height: size.height,
        outPath: out,
      });
    } finally {
      await closeBrowser();
    }
    process.stdout.write(`${out}\n`);
    return;
  }

  if (command === "social") {
    const meta = inspectRepo(repoArg(args));
    attachVisuals(meta, visualOptions(args));
    const size = parseSize(args.size || "1280x640");
    const out = path.resolve(args.out || `social-${size.id}.png`);
    try {
      await renderHtmlToPng({
        html: socialHtml(meta, size.width, size.height),
        width: size.width,
        height: size.height,
        outPath: out,
      });
    } finally {
      await closeBrowser();
    }
    process.stdout.write(`${out}\n`);
    return;
  }

  if (command === "demo") {
    const meta = inspectRepo(repoArg(args));
    attachVisuals(meta, visualOptions(args));
    const outDir = path.resolve(args["out-dir"] || args.out || "launch-kit");
    try {
      const demo = await renderDemo(meta, outDir, {
        capture: Boolean(args.capture),
        command: args.command,
        result: args.result,
      });
      process.stdout.write(`${demo.gif}\n${demo.mp4}\n`);
    } finally {
      await closeBrowser();
    }
    return;
  }

  if (command === "posts") {
    const meta = inspectRepo(repoArg(args));
    const outDir = path.resolve(args["out-dir"] || args.out || "launch-kit");
    fs.mkdirSync(outDir, { recursive: true });
    const en = path.join(outDir, "launch-post.en.md");
    const zh = path.join(outDir, "launch-post.zh-CN.md");
    fs.writeFileSync(en, englishPost(meta));
    fs.writeFileSync(zh, chinesePost(meta));
    process.stdout.write(`${en}\n${zh}\n`);
    return;
  }

  if (command === "launch") {
    const styles = args.styles ? String(args.styles).split(",").map((item) => item.trim()) : undefined;
    const result = await launchRepo(repoArg(args), {
      out: args["out-dir"] || args.out,
      styles,
      bannerSize: args.size,
      capture: Boolean(args.capture),
      command: args.command,
      title: args.title,
      tagline: args.tagline,
      preview: args.preview,
      result: args.result,
    });
    process.stdout.write(`${result.outDir}\n`);
    for (const file of result.written) process.stdout.write(`${file}\n`);
    return;
  }

  throw new Error(`Unknown command "${command}". Run repo-launch-kit help.`);
}

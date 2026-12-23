import fs from "node:fs";
import path from "node:path";
import { exists, firstSentence, readText, stripMarkdown } from "./util.js";

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  ".venv",
  "venv",
  "dist",
  "build",
  "vendor",
  "__pycache__",
  ".tox",
  "coverage",
  "gallery",
  "out",
]);

const LANG_BY_EXT = {
  ".py": "Python",
  ".js": "JavaScript",
  ".mjs": "JavaScript",
  ".cjs": "JavaScript",
  ".ts": "TypeScript",
  ".tsx": "TypeScript",
  ".rs": "Rust",
  ".go": "Go",
  ".rb": "Ruby",
  ".java": "Java",
  ".kt": "Kotlin",
  ".swift": "Swift",
  ".cs": "C#",
  ".cpp": "C++",
  ".cc": "C++",
  ".c": "C",
  ".php": "PHP",
  ".lua": "Lua",
  ".zig": "Zig",
};

function findReadme(root) {
  const names = ["README.md", "README.zh-CN.md", "Readme.md", "readme.md", "README.rst", "README"];
  for (const name of names) {
    const file = path.join(root, name);
    if (exists(file)) return file;
  }
  return "";
}

function parseTomlString(block, key) {
  const match = block.match(new RegExp(`^${key}\\s*=\\s*"([^"]*)"`, "m"));
  return match ? match[1] : "";
}

function parsePackageJson(root) {
  const file = path.join(root, "package.json");
  if (!exists(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function parsePyproject(root) {
  const text = readText(path.join(root, "pyproject.toml"));
  if (!text) return null;
  const project = text.split("[project]")[1]?.split(/\n\[/)[0] || text;
  const scriptsBlock = text.split("[project.scripts]")[1]?.split(/\n\[/)[0] || "";
  const scripts = {};
  for (const line of scriptsBlock.split("\n")) {
    const match = line.match(/^\s*([A-Za-z0-9_.-]+)\s*=\s*"([^"]+)"/);
    if (match) scripts[match[1]] = match[2];
  }
  return {
    name: parseTomlString(project, "name"),
    version: parseTomlString(project, "version"),
    description: parseTomlString(project, "description"),
    license: parseTomlString(project, "license") || (project.includes("MIT") ? "MIT" : ""),
    scripts,
  };
}

function parseCargo(root) {
  const text = readText(path.join(root, "Cargo.toml"));
  if (!text) return null;
  const pkg = text.split("[package]")[1]?.split(/\n\[/)[0] || "";
  return {
    name: parseTomlString(pkg, "name"),
    version: parseTomlString(pkg, "version"),
    description: parseTomlString(pkg, "description"),
    license: parseTomlString(pkg, "license"),
  };
}

function parseGoMod(root) {
  const text = readText(path.join(root, "go.mod"));
  const match = text.match(/^module\s+(\S+)/m);
  if (!match) return null;
  const parts = match[1].split("/");
  return { name: parts[parts.length - 1], module: match[1] };
}

function detectLanguage(root, hinted) {
  if (hinted) return hinted;
  const counts = new Map();
  const walk = (dir, depth) => {
    if (depth > 4) return;
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".") && entry.name !== ".github") continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(full, depth + 1);
        continue;
      }
      const lang = LANG_BY_EXT[path.extname(entry.name)];
      if (lang) counts.set(lang, (counts.get(lang) || 0) + 1);
    }
  };
  walk(root, 0);
  let best = "";
  let n = 0;
  for (const [lang, count] of counts) {
    if (count > n) {
      best = lang;
      n = count;
    }
  }
  return best;
}

function gitRemote(root) {
  const config = readText(path.join(root, ".git", "config"));
  const match = config.match(/url\s*=\s*(.+)/);
  if (!match) return { owner: "", repo: "", url: "" };
  const url = match[1].trim();
  const gh = url.match(/github\.com[:/](.+?)\/(.+?)(?:\.git)?$/);
  if (!gh) return { owner: "", repo: "", url };
  return { owner: gh[1], repo: gh[2].replace(/\.git$/, ""), url: `https://github.com/${gh[1]}/${gh[2].replace(/\.git$/, "")}` };
}

function licenseName(root, hinted) {
  if (hinted) return String(hinted).replace(/ License$/i, "");
  const text = readText(path.join(root, "LICENSE")) || readText(path.join(root, "LICENSE.md"));
  if (/MIT License/i.test(text)) return "MIT";
  if (/Apache License/i.test(text)) return "Apache-2.0";
  if (/GNU GENERAL PUBLIC LICENSE/i.test(text)) return "GPL";
  if (/BSD/i.test(text)) return "BSD";
  return text ? "Custom" : "";
}

function extractReadme(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let title = "";
  const paragraphs = [];
  const features = [];
  const commands = [];
  let inFence = false;
  let fenceLang = "";
  let fence = [];
  let section = "";
  let paragraph = [];

  const flushParagraph = () => {
    const text = stripMarkdown(paragraph.join(" "));
    paragraph = [];
    if (!text) return;
    if (/^(english|中文|简体中文)/i.test(text)) return;
    if (text.length < 12) return;
    paragraphs.push(text);
  };

  for (const line of lines) {
    const fenceMatch = line.match(/^```(\w*)/);
    if (fenceMatch) {
      if (inFence) {
        const block = fence.join("\n").trim();
        if (block && (!fenceLang || /^(bash|sh|shell|zsh|console|text)?$/.test(fenceLang))) {
          commands.push(block);
        }
        fence = [];
        inFence = false;
        fenceLang = "";
      } else {
        flushParagraph();
        inFence = true;
        fenceLang = fenceMatch[1] || "";
      }
      continue;
    }
    if (inFence) {
      fence.push(line);
      continue;
    }
    if (/^\s*$/.test(line)) {
      flushParagraph();
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)/);
    if (heading) {
      flushParagraph();
      const text = stripMarkdown(heading[2]);
      if (heading[1] === "#" && !title) title = text;
      section = text.toLowerCase();
      continue;
    }
    if (/^\s*\|/.test(line)) {
      flushParagraph();
      if (/^\s*\|?\s*:?-{3,}/.test(line) || /\|?\s*:?-{3,}\s*\|/.test(line)) continue;
      const cells = line.split("|").map((cell) => stripMarkdown(cell)).filter(Boolean);
      if (cells.length >= 2 && !/^(size|file|command|code|pixels|platform)$/i.test(cells[0])) {
        const item = cells.length >= 3 ? `${cells[0]} · ${cells[cells.length - 1]}` : cells.join(" · ");
        if (item.length > 6 && item.length < 80) features.push({ item, score: 2 });
      }
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
      flushParagraph();
      const item = stripMarkdown(line.replace(/^\s*([-*+]|\d+\.)\s+/, ""));
      if (item && item.length > 8 && item.length < 140) {
        const score = /check|feature|support|include|capabilit/.test(section)
          ? 3
          : /what|why|size|template/.test(section)
            ? 2
            : 1;
        features.push({ item, score });
      }
      continue;
    }
    if (/^!\[/.test(line.trim()) || /^\[!\[/.test(line.trim()) || /^<p /.test(line.trim()) || /^<\/?/.test(line.trim())) {
      flushParagraph();
      continue;
    }
    paragraph.push(line);
  }
  flushParagraph();

  const ranked = features
    .slice()
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
  return { title, paragraphs, features: unique(ranked).slice(0, 6), commands };
}

function unique(items) {
  const seen = new Set();
  const out = [];
  for (const item of items) {
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function joinContinued(block) {
  return block
    .split("\n")
    .map((line) => line.replace(/^\s*\$\s*/, "").trimEnd())
    .filter((line) => line && !line.startsWith("#"))
    .join("\n")
    .replace(/\\\n/g, " ")
    .split("\n")
    .map((line) => line.trim().replace(/\s+/g, " "))
    .filter(Boolean);
}

function pickDemoCommand(commands, cli) {
  const flat = commands.flatMap(joinContinued);
  const skip = /^(pip|npm|npx|pnpm|yarn|cargo|go install|git clone|mkdir|cp |python -m pip|uv )/i;
  const candidates = flat.filter((line) => !skip.test(line) && !line.includes("skills add") && !/--help\b/.test(line));
  const named = candidates.filter((line) => cli && line.startsWith(`${cli} `));
  const preferred = candidates.filter((line) => cli && (line.startsWith(cli) || line.includes(` ${cli} `) || line.startsWith("node ")));
  const pool = named.length ? named : preferred.length ? preferred : candidates;
  const weak = /(?:\s|^)(list|sizes|--version)$/;
  const strong = pool.find((line) => !weak.test(line));
  if (strong) return strong;
  if (pool[0]) return pool[0];
  return cli ? `${cli} --help` : "";
}

function pickInstall(commands) {
  const flat = commands.flatMap(joinContinued);
  return (
    flat.find((line) => /^(pip install|npm install|pnpm add|cargo install|go install)/.test(line)) ||
    flat.find((line) => /^npx skills add/.test(line)) ||
    ""
  );
}

export function inspectRepo(repoPath) {
  const root = path.resolve(repoPath);
  if (!exists(root) || !fs.statSync(root).isDirectory()) {
    throw new Error(`Repository path not found: ${root}`);
  }

  const pkg = parsePackageJson(root);
  const py = parsePyproject(root);
  const cargo = parseCargo(root);
  const go = parseGoMod(root);
  const readmePath = findReadme(root);
  const readme = readmePath ? extractReadme(readText(readmePath)) : { title: "", paragraphs: [], features: [], commands: [] };
  const remote = gitRemote(root);
  const folder = path.basename(root);

  const name =
    readme.title ||
    pkg?.name ||
    py?.name ||
    cargo?.name ||
    go?.name ||
    folder;

  const description =
    pkg?.description ||
    py?.description ||
    cargo?.description ||
    firstSentence(readme.paragraphs[0] || "") ||
    "";

  const tagline = firstSentence(readme.paragraphs.find((p) => p.length > 24) || description || name);

  const binName = pkg?.bin
    ? typeof pkg.bin === "string"
      ? pkg.name
      : Object.keys(pkg.bin)[0]
    : "";
  const scriptName = py?.scripts ? Object.keys(py.scripts)[0] : "";
  const cli = binName || scriptName || pkg?.name || py?.name || cargo?.name || name;

  const language = detectLanguage(
    root,
    pkg ? (exists(path.join(root, "tsconfig.json")) ? "TypeScript" : "JavaScript") : py ? "Python" : cargo ? "Rust" : go ? "Go" : "",
  );

  const version = pkg?.version || py?.version || cargo?.version || "";
  const license = licenseName(root, pkg?.license || py?.license || cargo?.license || "");
  const demoCommand = pickDemoCommand(readme.commands, cli);
  const install = pickInstall(readme.commands);
  const features = readme.features.length
    ? readme.features
    : readme.paragraphs.filter((item) => !/install|clone|published|skills add|until the repo/i.test(item)).slice(0, 3);

  return {
    root,
    name: stripMarkdown(name),
    folder,
    owner: remote.owner,
    repo: remote.repo || folder,
    url: remote.url,
    description: stripMarkdown(description),
    tagline: stripMarkdown(tagline),
    version,
    license,
    language,
    cli,
    install,
    demoCommand,
    features,
    readmePath: readmePath ? path.relative(root, readmePath) : "",
    paragraphs: readme.paragraphs.slice(0, 4),
  };
}

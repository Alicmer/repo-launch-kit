![repo-launch-kit banner](gallery/banner-launch-1280x640.png)

# repo-launch-kit

Local launch assets for a repository: README banners, GitHub social cards, a terminal demo, and bilingual draft posts. No paid API. Nothing is posted.

[中文说明](README.zh-CN.md)

repo-launch-kit is an Agent Skill plus a small CLI. Point it at a checkout. It reads the README, package metadata, and language, then writes the stills and the short demo a launch usually needs.

![repo-launch-kit hero](gallery/hero.png)

![Terminal demo of repo-launch-kit](gallery/demo.gif)

## Install

Install the skill with:

```bash
npx skills add Alicmer/repo-launch-kit
```

Or clone this repository and install from the local directory:

```bash
git clone https://github.com/Alicmer/repo-launch-kit.git
cd repo-launch-kit
npx skills add .
npm install
```

Chrome or Chromium must be available. Set `CHROME_PATH` if the renderer cannot find it. ffmpeg is required for the demo GIF and MP4. VHS is not required.

## Use

```bash
node bin/repo-launch-kit.js launch /path/to/repo --out-dir ./launch-kit
```

That writes:

| File | What it is |
| --- | --- |
| `banner-launch-1280x640.png` and the other styles | README top banner |
| `banner-launch-1500x500.png` | Wide README banner |
| `social-1280x640.png` | GitHub social preview |
| `social-1200x630.png` | Open Graph card |
| `demo.gif`, `demo.mp4` | Terminal demo of the project's CLI |
| `launch-post.en.md`, `launch-post.zh-CN.md` | Draft posts. Do not publish them from this tool. |
| `metadata.json` | What the inspector read |

Other commands:

```bash
node bin/repo-launch-kit.js inspect /path/to/repo
node bin/repo-launch-kit.js banner /path/to/repo --style paper --size 1500x500 --preview docs/cover.png --out banner.png
node bin/repo-launch-kit.js social /path/to/repo --size 1200x630 --preview docs/cover.png --out og.png
node bin/repo-launch-kit.js demo /path/to/repo --out-dir ./launch-kit --result cover.png
node bin/repo-launch-kit.js posts /path/to/repo --out-dir ./launch-kit
node bin/repo-launch-kit.js styles
```

Banner styles: `launch`, `paper`, `terminal`, `signal`, `split`.

`--preview image1.png,image2.png` places the project's own visuals on the banner and social card. `--result path.png` is the image revealed at the end of the demo. If those flags are omitted, the tool looks for obvious gallery, docs, and `--out` images.

`--capture` runs the demo command inside the target repository and uses the real output. Leave it off unless you trust that code. The demo GIF then pauses on the generated result image.

## Gallery

These files were generated from public clones of [Alicmer/hege](https://github.com/Alicmer/hege) and [Alicmer/cover-skill](https://github.com/Alicmer/cover-skill).

![Gallery contact sheet](gallery/contact-sheet.png)

| hege launch banner | cover-skill paper banner |
| --- | --- |
| ![hege launch banner](gallery/hege/banner-launch-1280x640.png) | ![cover-skill paper banner](gallery/cover-skill/banner-paper-1280x640.png) |

| hege social card | cover-skill Open Graph card |
| --- | --- |
| ![hege social card](gallery/hege/social-1280x640.png) | ![cover-skill OG card](gallery/cover-skill/social-1200x630.png) |

Demo GIFs from those repositories:

- hege: [gallery/hege/demo.gif](gallery/hege/demo.gif)
- cover-skill: [gallery/cover-skill/demo.gif](gallery/cover-skill/demo.gif)

Rebuild the gallery after cloning those repositories locally:

```bash
npm run gallery -- --hege /path/to/hege --cover /path/to/cover-skill
```

## Why this exists

Nearby tools cover one piece of a launch: a hosted social image, a cinematic film, or a VHS recording. This kit stays on one checkout and writes the banner set, the social cards, a terminal demo without VHS, and English plus Chinese drafts. The comparison is in [docs/competitors.md](docs/competitors.md).

## Fonts

Banners and demos use Inter, Fraunces, JetBrains Mono, and Noto Sans SC. All four are under the SIL Open Font License 1.1. See [fonts/README.md](fonts/README.md) and `licenses/`.

## Limitations

- Copy is extracted from the README and package files. A weak tagline can be overridden with `--title` and `--tagline`.
- The demo is a rendered terminal window, not a recording of an interactive TUI.
- `--capture` executes a command from the target repository. Use it only on code you trust.
- Draft posts keep the language found in the repository. Edit them before anyone publishes.
- GitHub has no public API for uploading a social preview. Upload the PNG yourself if you want it on the repository.

## Related projects

- [cover-skill](https://github.com/Alicmer/cover-skill) — single Chinese-typography covers for Xiaohongshu, Douyin, Bilibili, and WeChat.
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — one outline turned into a Xiaohongshu-style multi-image carousel, a cover plus content slides.
- [recap-skill](https://github.com/Alicmer/recap-skill) — notes, Markdown, or CSV turned into a scroll-driven recap page, a long share image, and social cards.
- [deck-skill](https://github.com/Alicmer/deck-skill) — a Markdown outline turned into a designed 16:9 slide deck, with PNG slides and a PDF.

## 相关项目

- [cover-skill](https://github.com/Alicmer/cover-skill) — 为小红书、抖音、B站和微信生成单张中文排版封面。
- [carousel-skill](https://github.com/Alicmer/carousel-skill) — 把一份提纲做成小红书风格的多图轮播：一张封面，加上内容页。
- [recap-skill](https://github.com/Alicmer/recap-skill) — 把笔记、Markdown 或 CSV 做成可滚动的回顾页、长图和社交卡片。
- [deck-skill](https://github.com/Alicmer/deck-skill) — 把一份 Markdown 提纲做成 16:9 演示幻灯片，导出每页 PNG 和整套 PDF。

## License

MIT. See [LICENSE](LICENSE). Bundled fonts stay under the SIL Open Font License 1.1.

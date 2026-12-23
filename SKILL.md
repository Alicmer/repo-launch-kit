---
name: repo-launch-kit
description: >
  Generate a local launch set for a repository: README banners, GitHub social
  and Open Graph cards, a terminal demo GIF or MP4, and English plus Chinese
  launch drafts. Use when the user asks for a README banner, social preview,
  OG card, demo GIF, or launch post. Never post or upload the drafts.
---

# repo-launch-kit

Read a checkout and write launch assets. Rendering is local: HTML/CSS, bundled OFL fonts, Playwright, and ffmpeg. No paid API.

## When to use

- The user wants a README banner, GitHub social preview, or Open Graph card.
- The user wants a short demo GIF of the project's CLI.
- The user wants English and Chinese launch copy as drafts.

Do not post, tweet, upload a social preview, or send the drafts. Write files and stop.

## Setup

From this skill directory:

```bash
npm install
```

Chrome or Chromium must be installed. Set `CHROME_PATH` if the renderer cannot find it. ffmpeg must be on `PATH` for the demo GIF and MP4. VHS is not required.

## Generate the launch set

```bash
node bin/repo-launch-kit.js launch /path/to/repo --out-dir ./launch-kit
```

That writes banners, social cards, `demo.gif`, `demo.mp4`, `launch-post.en.md`, `launch-post.zh-CN.md`, and `metadata.json`.

Useful commands:

```bash
node bin/repo-launch-kit.js inspect /path/to/repo
node bin/repo-launch-kit.js banner /path/to/repo --style paper --size 1500x500 --preview docs/cover.png --out banner.png
node bin/repo-launch-kit.js social /path/to/repo --size 1200x630 --preview docs/cover.png --out og.png
node bin/repo-launch-kit.js demo /path/to/repo --out-dir ./launch-kit --result cover.png
node bin/repo-launch-kit.js posts /path/to/repo --out-dir ./launch-kit
node bin/repo-launch-kit.js styles
```

Banner styles: `launch`, `paper`, `terminal`, `signal`, `split`.

`--preview image1.png,image2.png` puts the project's own images on banners and social cards. `--result path.png` is the image revealed at the end of the demo. Omit them to auto-detect obvious gallery, docs, and `--out` images.

`--capture` runs the demo command inside the target repo and uses the real output. Leave it off unless the user asked to run that code and the repository is trusted. After the command, the demo pauses on the result image.

## After rendering

Open every PNG and the GIF. Check that:

1. The project name is fully visible and readable at thumbnail size.
2. The tagline is not cut off mid-word in a broken way.
3. Chinese glyphs, if any, are intact.
4. The drafts are still files. Do not publish them.

If the extracted tagline is weak, rerun with `--title` and `--tagline`.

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

The CLI lives at the repository root. From a clone of this skill:

```bash
npm install
node bin/repo-launch-kit.js launch /path/to/repo --out-dir ./launch-kit
```

Do not post, tweet, upload a social preview, or send the drafts. Write files and stop.

`--preview image1.png,image2.png` puts the project's own images on banners and social cards. `--result path.png` is the image revealed at the end of the demo.

`--capture` runs the demo command inside the target repo. Leave it off unless the user asked to run that code and the repository is trusted.

Open every generated image before handing it over. Check the project name, the tagline, and any Chinese glyphs.

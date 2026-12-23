# Competitors and nearby tools

This note records public projects inspected before repo-launch-kit 0.1.0. Star counts are from GitHub on 23 December 2026 and will drift. The point is the job each tool does, and the gap this kit fills.

repo-launch-kit reads a local repository and writes a launch set: README banners in several styles, GitHub social / Open Graph cards, a terminal demo GIF and MP4, and English plus Chinese post drafts. Rendering is local. There is no paid API, and the kit never posts.

## Launch films and agent motion

| Project | What it does | Difference |
| --- | --- | --- |
| [Leonxlnx/cinetic](https://github.com/Leonxlnx/cinetic) (~10.7k stars) | Agent skill and studio for cinematic launch films, motion design, scripts, and music. Install with `npx skills add Leonxlnx/cinetic --skill cinetic-studio`. | Cinetic directs a film. repo-launch-kit makes the stills and the short CLI demo a README needs on day one: banner, social card, terminal GIF, and bilingual drafts. It does not try to replace a 60-second motion piece. |
| [conorbronsdon/demo-gif-skill](https://github.com/conorbronsdon/demo-gif-skill) | Agent skill that records a CLI with VHS or a web app with Playwright, then compresses a README GIF. | Strong at recording. It depends on VHS for terminal demos. repo-launch-kit draws the terminal in HTML/CSS, captures frames with Playwright, and encodes with ffmpeg, so VHS is not required. It also writes the banner and social card in the same run. |
| [silicon-based-Lin/terminal-demo-gif](https://github.com/silicon-based-Lin/terminal-demo-gif) | Turns transcripts into terminal GIFs and PNG covers. | Transcript-first demo renderer. It does not inspect a repo and emit the rest of a launch kit. |
| [charmbracelet/vhs](https://github.com/charmbracelet/vhs) (~21.7k stars) | Tape-script terminal recorder. The usual way to make a CLI GIF. | Excellent recorder, not a repo launch kit. repo-launch-kit avoids a VHS install and stays inside Node, Chrome, and ffmpeg. |

## Social cards and README banners

| Project | What it does | Difference |
| --- | --- | --- |
| [wei/socialify](https://github.com/wei/socialify) (~2.2k stars) | Hosted and self-hostable GitHub social images with patterns, badges, and live star counts. | The common default for a repo card. It is a hosted image service first. repo-launch-kit works offline from a checkout, writes several banner styles plus a demo, and does not phone a badge API. |
| [nirholas/RepoCard](https://github.com/nirholas/RepoCard) | Reads a repo and uses a model to art-direct 1280×640 social cards. CLI, bulk export, MCP, optional browser upload. | Card quality is the focus, and design comes from Workers AI. repo-launch-kit stays deterministic and local: no model call, no upload step. |
| [numtide/banner-generator](https://github.com/numtide/banner-generator) | SVG/PNG banners from GitHub metadata, with a hosted banner URL for Numtide repos. | Org banner service. repo-launch-kit is a local CLI for any checkout, including repos that are not on GitHub yet. |
| [rtorcato/brand-kit](https://github.com/rtorcato/brand-kit) | Init command that writes SVG/PNG banner, mobile banner, social card, and favicon. | Close on still assets. It does not generate a CLI demo or bilingual launch drafts, and it is not packaged as an agent skill for this launch set. |
| [Atypical-Consulting/og-engine](https://github.com/Atypical-Consulting/og-engine) | Fast OG renderer and a banner script that can open PRs across an account. | Account-scale card factory. repo-launch-kit stays on one local repo and adds the demo and drafts. |
| [postready/social-preview-cli](https://github.com/postready/social-preview-cli) | CLI for OG cards from a title and subtitle, several presets and themes. | You type the copy. repo-launch-kit reads the README and package metadata so the card starts from the repo. |
| [sjh9714/cover-my-repo](https://github.com/sjh9714/cover-my-repo) (also cited as repo-cover) | One command, three social preview cards, local Chrome. Agent-oriented, CJK-aware. | Closest still-image skill. repo-launch-kit adds README banner styles, a terminal demo, and Chinese plus English drafts. |
| [liush2yuxjtu/github-social-preview-ai](https://github.com/liush2yuxjtu/github-social-preview-ai) | Agent skill: text-free art plus HTML type for 1280×640 covers, with thumbnail checks. | Careful about CJK and thumbnail size. Backgrounds can come from image generation. repo-launch-kit draws type and layout only, with bundled OFL fonts, and covers the rest of the launch set. |
| [chensy787/GitCard](https://github.com/chensy787/GitCard) | In-browser aesthetic GitHub social preview generator. | Manual web tool. No repo inspection CLI, demo, or drafts. |

## What repo-launch-kit is for

Use this kit when a repository needs a launch set from the files already in the checkout:

1. README top banners, several styles, readable at thumbnail size.
2. GitHub social preview at 1280×640 and an Open Graph card at 1200×630.
3. A short terminal demo of the project's CLI, without VHS.
4. English and Chinese launch drafts as text files.

Use Cinetic when the deliverable is a directed film. Use VHS or demo-gif-skill when you need a faithful recording of a live TUI. Use Socialify when a hosted, auto-updating badge image is enough.

## Limits of this comparison

- Hosted products change faster than a README. Re-check a project before relying on a star count or a feature list.
- Some nearby tools are web apps with no public repository, or repositories that were not reachable during this survey.
- repo-launch-kit reconstructs a demo from the README, or from a command you allow it to run with `--capture`. It is not a screen recording of an interactive session.

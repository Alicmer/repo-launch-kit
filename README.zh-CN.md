![repo-launch-kit 横幅](gallery/banner-launch-1280x640.png)

# repo-launch-kit

从本地仓库生成发布素材：README 横幅、GitHub 社交预览图、终端演示，以及中英双语草稿。不调用付费 API，也不会替你发帖。

[English](README.md)

repo-launch-kit 是一个 Agent Skill，外加一个小命令行工具。指向一个仓库后，它会读取 README、包信息和语言，然后写出发布时常用的静帧和短演示。

![repo-launch-kit 主视觉](gallery/hero.png)

![repo-launch-kit 终端演示](gallery/demo.gif)

## 安装

仓库发布到 Alicmer 之后，可以用下面的命令安装 skill：

```bash
npx skills add Alicmer/repo-launch-kit
```

在那之前，先克隆本仓库，再从本地目录安装：

```bash
git clone https://github.com/Alicmer/repo-launch-kit.git
cd repo-launch-kit
npx skills add .
npm install
```

需要 Chrome 或 Chromium。如果渲染器找不到浏览器，设置 `CHROME_PATH`。演示 GIF 和 MP4 需要 ffmpeg。不需要 VHS。

## 使用

```bash
node bin/repo-launch-kit.js launch /path/to/repo --out-dir ./launch-kit
```

会写出：

| 文件 | 内容 |
| --- | --- |
| `banner-launch-1280x640.png` 及其他风格 | README 顶部横幅 |
| `banner-launch-1500x500.png` | 宽版 README 横幅 |
| `social-1280x640.png` | GitHub 社交预览图 |
| `social-1200x630.png` | Open Graph 卡片 |
| `demo.gif`、`demo.mp4` | 项目命令行的终端演示 |
| `launch-post.en.md`、`launch-post.zh-CN.md` | 发布草稿。本工具不会发布它们。 |
| `metadata.json` | 检查器读到的信息 |

其他命令：

```bash
node bin/repo-launch-kit.js inspect /path/to/repo
node bin/repo-launch-kit.js banner /path/to/repo --style paper --size 1500x500 --preview docs/cover.png --out banner.png
node bin/repo-launch-kit.js social /path/to/repo --size 1200x630 --preview docs/cover.png --out og.png
node bin/repo-launch-kit.js demo /path/to/repo --out-dir ./launch-kit --result cover.png
node bin/repo-launch-kit.js posts /path/to/repo --out-dir ./launch-kit
node bin/repo-launch-kit.js styles
```

横幅风格：`launch`、`paper`、`terminal`、`signal`、`split`。

`--preview image1.png,image2.png` 会把项目自己的图放到横幅和社交卡片上。`--result path.png` 是演示结束时揭开的结果图。不写这两个参数时，工具会查找 gallery、docs 和 `--out` 里明显的图片。

`--capture` 会在目标仓库里运行演示命令，并使用真实输出。只有在你信任那段代码时才打开。演示 GIF 最后会停在生成的结果图上。

## 样例

这些文件来自 [Alicmer/hege](https://github.com/Alicmer/hege) 和 [Alicmer/cover-skill](https://github.com/Alicmer/cover-skill) 的公开克隆。

![样例总览](gallery/contact-sheet.png)

| hege 发布横幅 | cover-skill 纸面横幅 |
| --- | --- |
| ![hege 发布横幅](gallery/hege/banner-launch-1280x640.png) | ![cover-skill 纸面横幅](gallery/cover-skill/banner-paper-1280x640.png) |

| hege 社交卡片 | cover-skill Open Graph 卡片 |
| --- | --- |
| ![hege 社交卡片](gallery/hege/social-1280x640.png) | ![cover-skill OG 卡片](gallery/cover-skill/social-1200x630.png) |

这两个仓库的演示 GIF：

- hege：[gallery/hege/demo.gif](gallery/hege/demo.gif)
- cover-skill：[gallery/cover-skill/demo.gif](gallery/cover-skill/demo.gif)

把这两个仓库克隆到本地后，可以重建样例：

```bash
npm run gallery -- --hege /path/to/hege --cover /path/to/cover-skill
```

## 为什么做这个

附近的工具通常只覆盖发布中的一块：托管社交图、电影感短片，或 VHS 录屏。这个工具停在一个本地仓库上，写出横幅、社交卡片、不依赖 VHS 的终端演示，以及中英草稿。对比见 [docs/competitors.md](docs/competitors.md)。

## 字体

横幅和演示使用 Inter、Fraunces、JetBrains Mono 和 Noto Sans SC。四套字体都是 SIL Open Font License 1.1。见 [fonts/README.md](fonts/README.md) 和 `licenses/`。

## 限制

- 文案来自 README 和包文件。标语不理想时，可以用 `--title` 和 `--tagline` 覆盖。
- 演示是渲染出来的终端窗口，不是交互式 TUI 的实况录屏。
- `--capture` 会执行目标仓库里的命令。只对你信任的代码使用。
- 草稿会保留仓库原文的语言。发布前请人工改写。
- GitHub 没有公开的社交预览上传接口。如果要换仓库封面，请自行上传 PNG。

## 许可证

MIT。见 [LICENSE](LICENSE)。捆绑字体仍遵循 SIL Open Font License 1.1。

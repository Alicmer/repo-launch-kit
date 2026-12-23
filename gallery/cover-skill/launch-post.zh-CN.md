# 发布草稿 — 中文

状态：仅草稿。不要自动发布本文件。

## 短帖

cover-skill 发布了。

Local Chinese covers and posters for Xiaohongshu, Douyin, Bilibili, and WeChat — real fonts, exact platform sizes, no paid API.

https://github.com/Alicmer/cover-skill

## 较长说明

cover-skill 0.1.0 的中文发布草稿。下面保留从仓库读到的要点，发布前请改成你要对外说的话。

Local Agent Skill and renderer for Chinese-typography covers and posters.

它能做的事：
- xhs · Xiaohongshu 3:4
- douyin · Douyin / video 9:16
- bilibili · Bilibili 16:10
- wechat · WeChat official account header

试用：

```bash
npm install
node bin/cover-skill.js render --title "把复杂的事讲清楚" --subtitle "一份给创作者的写作方法" --kicker "十二月刊" --size xhs --style editorial --out cover.png
```

仓库：https://github.com/Alicmer/cover-skill

## 发布前请人工确认

- 配图使用 social-1280x640.png 或 social-1200x630.png。
- 若平台支持动图，可附上 demo.gif。
- 本工具只写草稿，不会发帖、上传或发送。

# Launch draft — English

Status: draft only. Do not post this file automatically.

## Short post

cover-skill is out.

Local Chinese covers and posters for Xiaohongshu, Douyin, Bilibili, and WeChat — real fonts, exact platform sizes, no paid API.

https://github.com/Alicmer/cover-skill

## Longer post

cover-skill 0.1.0 is a JavaScript project.

Local Agent Skill and renderer for Chinese-typography covers and posters.

What it does:
- xhs · Xiaohongshu 3:4
- douyin · Douyin / video 9:16
- bilibili · Bilibili 16:10
- wechat · WeChat official account header

Try it:

```bash
npm install
node bin/cover-skill.js render --title "把复杂的事讲清楚" --subtitle "一份给创作者的写作方法" --kicker "十二月刊" --size xhs --style editorial --out cover.png
```

Repo: https://github.com/Alicmer/cover-skill

## Notes for the person posting

- Attach the social card at social-1280x640.png or social-1200x630.png.
- Attach demo.gif if the channel supports animation.
- This kit writes drafts. It does not publish, upload, or send them.

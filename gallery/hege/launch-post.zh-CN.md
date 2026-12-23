# 发布草稿 — 中文

状态：仅草稿。不要自动发布本文件。

## 短帖

hege 发布了。

hege is a local quality gate for source code.

https://github.com/Alicmer/hege

## 较长说明

hege 0.2.0 的中文发布草稿。下面保留从仓库读到的要点，发布前请改成你要对外说的话。

Local quality gate that checks whether source code is acceptable (合格).

它能做的事：
- Syntax / parse for Python, JavaScript, and TypeScript
- Unused imports
- Placeholder leftovers such as TODO, FIXME, and ... existing code ...
- Invented names and hallucinated standard-library or JavaScript APIs

试用：

```bash
pip install -e .
hege report samples/acceptable.py --out hege-report
```

仓库：https://github.com/Alicmer/hege

## 发布前请人工确认

- 配图使用 social-1280x640.png 或 social-1200x630.png。
- 若平台支持动图，可附上 demo.gif。
- 本工具只写草稿，不会发帖、上传或发送。

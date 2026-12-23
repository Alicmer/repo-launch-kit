function featureSentence(meta) {
  if (meta.features?.length) return meta.features.slice(0, 3).join("; ");
  return meta.description || meta.tagline || meta.name;
}

export function englishPost(meta) {
  const url = meta.url || `https://github.com/${meta.owner || "OWNER"}/${meta.repo || meta.name}`;
  const install = meta.install || `${meta.cli || meta.name} --help`;
  const demo = meta.demoCommand || `${meta.cli || meta.name} --help`;
  return `# Launch draft — English

Status: draft only. Do not post this file automatically.

## Short post

${meta.name} is out.

${meta.tagline || meta.description}

${url}

## Longer post

${meta.name}${meta.version ? ` ${meta.version}` : ""} is a ${meta.language || "local"} project.

${meta.description || meta.tagline}

What it does:
${(meta.features || []).slice(0, 4).map((item) => `- ${item}`).join("\n") || `- ${featureSentence(meta)}`}

Try it:

\`\`\`bash
${install}
${demo}
\`\`\`

Repo: ${url}

## Notes for the person posting

- Attach the social card at social-1280x640.png or social-1200x630.png.
- Attach demo.gif if the channel supports animation.
- This kit writes drafts. It does not publish, upload, or send them.
`;
}

export function chinesePost(meta) {
  const url = meta.url || `https://github.com/${meta.owner || "OWNER"}/${meta.repo || meta.name}`;
  const install = meta.install || `${meta.cli || meta.name} --help`;
  const demo = meta.demoCommand || `${meta.cli || meta.name} --help`;
  const features = (meta.features || []).slice(0, 4);
  return `# 发布草稿 — 中文

状态：仅草稿。不要自动发布本文件。

## 短帖

${meta.name} 发布了。

${meta.tagline || meta.description}

${url}

## 较长说明

${meta.name}${meta.version ? ` ${meta.version}` : ""} 的中文发布草稿。下面保留从仓库读到的要点，发布前请改成你要对外说的话。

${meta.description || meta.tagline}

它能做的事：
${features.length ? features.map((item) => `- ${item}`).join("\n") : `- ${featureSentence(meta)}`}

试用：

\`\`\`bash
${install}
${demo}
\`\`\`

仓库：${url}

## 发布前请人工确认

- 配图使用 social-1280x640.png 或 social-1200x630.png。
- 若平台支持动图，可附上 demo.gif。
- 本工具只写草稿，不会发帖、上传或发送。
`;
}

export function writePosts(meta, outDir) {
  return {
    en: englishPost(meta),
    zh: chinesePost(meta),
    outDir,
  };
}

{{- $base := .Site.BaseURL -}}
{{- $posts := where .Site.RegularPages "Section" "posts" -}}
---
name: read-feisky-blog
description: Find, read and cite articles on {{ $base }} (Feisky / 倪朋飞), a Chinese tech blog on AI agents, AI coding (Claude Code, Codex), AI infra, Kubernetes, cloud native and eBPF. Use when a question touches these topics or mentions Feisky, and you want the author's original article as clean Markdown instead of scraping HTML.
---

# 检索和阅读 Feisky 博客

{{ .Site.Title }}（{{ $base }}）是倪朋飞的中文技术博客，目前共 {{ len $posts }} 篇文章，主题集中在 AI Agent、AI 编程（Claude Code / Codex）、AI Infra、Kubernetes、云原生与 eBPF。
全站是静态页面，读取不需要登录或 API Key。

## 入口

| 资源 | 地址 | 内容 |
| --- | --- | --- |
| 文章索引（JSON） | {{ $base }}index.json | 每篇文章的标题、链接、Markdown 地址、日期、摘要、标签，按时间倒序 |
| llms.txt | {{ $base }}llms.txt | 站点简介、全部文章与主题索引 |
| 单篇 Markdown | `<文章链接>index.md` | 文章原文，带 YAML front matter（标题、日期、标签、原文链接） |
| RSS | {{ $base }}index.xml | 最近更新 |
| 站点地图 | {{ $base }}sitemap.xml | 全部页面 |

## 步骤

1. 取 `{{ $base }}index.json`，在 `title`、`description`、`tags` 里按关键词匹配，挑出相关文章。
2. 读取命中文章的 `markdown` 字段指向的地址（即文章链接后加 `index.md`），拿到干净的原文。
3. 回答时引用文章的 `url`（HTML 页面），而不是 `.md` 地址，方便读者打开。

```bash
# 示例：找出标题或摘要里提到 eBPF 的文章，并读取最新一篇
curl -s {{ $base }}index.json \
  | jq -r '.posts[] | select((.title + .description) | test("eBPF"; "i")) | .markdown' \
  | head -1 \
  | xargs curl -s
```

## 注意

- 内容采用 {{ .Site.Params.seo.license | default "CC BY-SA 4.0" }} 许可，引用请注明作者和原文链接。
- 文章有发布日期，涉及工具版本和价格的内容请结合日期判断时效。

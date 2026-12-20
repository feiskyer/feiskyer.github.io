---
title: "Gemini 3.0 霸榜：AI性能天花板被彻底捅破了"
description: "谷歌正式发布 Gemini 3.0 Pro 预览版，登顶 LMArena 并在 MathArena、ScreenSpot、ARC-AGI-2、人类终极考试等基准上大幅超越 GPT-5.1 和 Claude Sonnet 4.5，本文实测其编程与界面克隆能力表现。"
url: "https://feisky.xyz/posts/2025-11-19-gemini-3/"
author: "Pengfei Ni"
date: 2025-11-19T22:00:00+08:00
lastmod: 2026-12-20T08:31:46+08:00
tags: ["AI","大模型","AI Agent","Gemini"]
license: "CC BY-SA 4.0"
---

# Gemini 3.0 霸榜：AI性能天花板被彻底捅破了

Gemini 3.0 终于来了，谷歌昨天晚上正式发布了 Gemini 3.0 Pro 预览版，各项测评直接登顶，刷爆 LMArena 榜单。除 SWE-Bench Verified 这一项比 Sonnet 4.5 低一个百分点外，其他各个指标都超越 OpenAI GPT-5.1 和 Claude Sonnet 4.5。特别是 MathArena（数学推理基准）、ScreenSpot（高分辨率GUI基准）、ARC-AGI-2（抽象推理基准）、Human’s Last Exam（人类终极考试基准）等测评基准上都有一倍或数倍的能力提升，这在最近的各大新发顶级模型上还是头一次见。

![Gemini 3.0测评](https://feisky.xyz/images/3eaf6d3a-555f-4c8f-b429-8fe19bc2a8d9.png)

Gemini 3.0 现在已经可以直接在 AI Studio、Gemini App 以及 API 调用中使用了。对于 US 用户，Google 搜索的 AI Mode 也已经切换到 Gemini 3.0 模型。大家可以玩起来。

并且，这次 Google 炒作这么久，发布的结果也还真的没让大家失望。 第一时间到 AI Studio 测试了下之前盛传已久的 MacOS 克隆、Windows 克隆，效果还不错：

![MacOS克隆](https://feisky.xyz/images/ffbf66f5-eb90-4904-a9cd-64e0914245f6.png)

克隆的 MacOS 自带了一个 Gemini AI 聊天工具，直接聊天也没问题（它会自动调用 Gemini 去跟你交互）。

![Windows Clone](https://feisky.xyz/images/111afef9-c710-428b-b5de-f7acc4a02e8f.png)

不过稍有遗憾的是 Gemini CLI 暂时还不可用（可能是为了让大家去试用新发的 Antigravity），需要到 <https://goo.gle/enable-preview-features> 去注册候选名单，等 Google 批了之后才可用。

![Gemini CLI注册](https://feisky.xyz/images/4d0550a1-5425-4ac3-ad49-1c435b64fcda.png)

除 Gemini 3.0 之外，Google 这次还发布了另一个重磅 AI 开发工具 Antigravity，直接复刻了 Cursor/Windsurf，支持 Agent、MCP、浏览器控制、VSCode 扩展等。主要功能包括：

- 以 Agent 为核心，提供 **Editor**（同步IDE）与 **Manager**（异步管控）双界面，并提供任务级 Artifacts 提升可验证透明度。

- 能跨编辑器、终端与浏览器自主执行端到端开发，并将用户的批注与反馈无缝纳入持续运行。
- 内建知识库与自我学习，支持 **Gemini 3**、**Claude Sonnet 4.5**、**GPT‑OSS**。
- 支持 Mac、Windows、Linux 等主流操作系统。

Antigravity 目前完全免费使用，可以到 <https://antigravity.google/> 下载试用。

![image-20251119130024810](https://feisky.xyz/images/7706d9de-282b-4b7f-ac42-7dd02a7c032b.png)

---
title: "装完OpenClaw不知道干嘛？这几个进阶玩法别错过"
description: "装完 OpenClaw 不知道怎么用？本文分享 AI 日报自动生成、调度 Codex 与 Claude Code、打造第二大脑、内容创作工厂、K8s 安全部署等进阶玩法，帮你把 OpenClaw 从聊天机器人变成真正干活的 Agent。"
url: "https://feisky.xyz/posts/2026-02-26-%E8%A3%85%E5%AE%8Copenclaw%E4%B8%8D%E7%9F%A5%E9%81%93%E5%B9%B2%E5%98%9B%E8%BF%99%E5%87%A0%E4%B8%AA%E8%BF%9B%E9%98%B6%E7%8E%A9%E6%B3%95%E5%88%AB%E9%94%99%E8%BF%87/"
author: "Pengfei Ni"
date: 2026-02-26T10:00:00+08:00
lastmod: 2026-02-26T10:00:00+08:00
tags: ["AI","OpenClaw","AI Agent","Skills"]
license: "CC BY-SA 4.0"
---

# 装完OpenClaw不知道干嘛？这几个进阶玩法别错过

装完 OpenClaw 之后，很多人就拿它聊聊天、写写文案，然后觉得也就那样。

说真的，太浪费了。

OpenClaw 的核心设计不是聊天机器人，而是一个可以帮你执行任务、跑定时任务、自主完成工作的 Agent。它不只是回答你问题，还能帮你干活，编程、写作、跑脚本、调度其他 AI 工具干活，甚至在你睡觉的时候悄悄把明天的工作准备好。

下面分享几个我自己在用的玩法，从简单到复杂，随便挑一个入手。

## AI 日报自动生成

这个应该是最简单的使用场景了。你可以让 OpenClaw 帮你自动从指定的技术博客、RSS 订阅源、社交媒体抓取最新内容，AI 打分筛选，每天推一份精选到你的 Slack 或者飞书上。

这种配置以往还需要专门写个程序，然后再去告诉 AI 调用。现在则不需要了，只要告诉 OpenClaw 你想要抓取哪些链接，它就可以帮你自动写好代码，并在需要时问你要相关的 API Key，然后帮你配置好定时任务。

OpenClaw 支持完整的 `cron` 表达式，心跳任务走独立的队列通道，不跟实时消息抢位置。就这点，让定时任务真的靠谱，不会漏发。

## 让 OpenClaw 调度 Codex 和 Claude Code

这是我最近觉得最有意思的玩法。

OpenClaw 内置了 [`coding-agent` Skill](https://github.com/openclaw/openclaw/blob/main/skills/coding-agent/SKILL.md)，专门用来把编程任务委托给 Codex 或 Claude Code。你跟 OpenClaw 说“帮我用 claude 修复项目中的 xxx bug”，它把任务拆好之后，直接在后台起一个 Codex 或 Claude Code 进程去干，干完了通知你。

OpenClaw 不会一直等着这些结果，而是异步运行这些 Agent，你可以继续聊别的，它在完成后会主动通知你。甚至还可以让多个任务同时跑，不同任务跑在不同的 git worktree，互不干扰。

Codex 的调用方式差不多，把 `claude` 换成 `codex` 就行。这两个编程工具我都在用，各有适合的场景。

不过它这个 Skill 有时候也不太稳定，有时候也很影响效率。后面打算做两个专门的 Codex 和 Claude Code Skill，等稳定了之后再开源出来。

## 变成你的第二大脑

OpenClaw 天然有持久记忆，你只需要充分利用它。

比如给 OpenClaw 接上 Slack，然后你就可以随时给 Bot 发消息，说记住这个，它就永久存到自己的记忆中了。

如果记忆文件比较多，或者你想接入已有的知识库（比如可以把 Markdown 格式的文档目录直接配置到 OpenClaw 的记忆中），你还可以开启 OpenClaw 的混合检索，在 Markdown 记忆文件之上再加上向量搜索，相当于给 Agent 配了一套 RAG 系统，存进去的东西可以更快检索到。

传统笔记软件的核心矛盾一直是存进去容易，找出来难，而这种 Agent+RAG 系统可能是第一次从根本上解决这个问题。

## 内容创作工厂

给内容生产装一条流水线，是另一个我觉得很有意思的玩法。

给 OpenClaw 装备三个分工明确的 Agent：研究 Agent 每天自动扫描汇总热点（跟 AI 日报生成一样的逻辑），输出几个有意思的选题；写作 Agent 拿到选题构建大纲，撰写草稿；配图 Agent 根据内容生成封面图和文章配图。把这个流程配置成定时任务，你什么都不做，图文并茂的文章就帮你写好了。

这个模式的关键是每个 Agent 只做一件事，每件事都是一个固定的 workflow。研究 Agent 不管写作，写作 Agent 不管配图，配图 Agent 只看内容生图。上下文干净，输出质量稳定，比塞给一个 Agent 全做强得多。

不过说实话，这个模式实际跑起来并不会很美好。AI 写的初稿质量参差不齐，很多内容还都需要你做大量修改才能符合你的要求。

## K8s 安全部署

想让 OpenClaw 7×24 稳定跑起来，最简单是一台 Mac Mini，但如果你本来就有 K8s 集群，容器化放进去更省心。K8s 给它三层保护：容器隔离、网络策略、资源限制。容器不碰宿主机文件系统，Network Policy 只放行外部 API 出口、挡住内网，资源上限防止失控吃算力。

我自己维护了一个 Helm Chart：[`feiskyer/openclaw-kubernetes`](https://github.com/feiskyer/openclaw-kubernetes)，内置了 LiteLLM 作为模型网关。API Key 统一管在网关层，OpenClaw 只知道本地的 LiteLLM 地址，拿不到真实密钥，这样就算哪个 Skill 出问题也泄不出去。一条命令部署：

```bash
helm install openclaw oci://ghcr.io/feiskyer/openclaw-kubernetes/openclaw \
   --create-namespace --namespace openclaw \
   --set secrets.openclawGatewayToken=$gatewayToken \
   --set secrets.telegramBotToken=$telegramBotToken
```

一个安全细节要注意，OpenClaw 的 Web 前端没有任何认证，千万不要直接暴露到公网上。正常使用，接入 Telegram、Slack 之类的聊天工具，在聊天工具中给 OpenClaw 发指令也完全不需要把 GateWay 公开。

## 玩法灵感库

如果看完这些还是不知道从哪入手，GitHub 上有个 [`awesome-openclaw-usecases`](https://github.com/hesamsheikh/awesome-openclaw-usecases) 仓库，收集了 30 个已验证的真实用例，也可以去看看，找找灵感。

几个让我印象深的案例：

语音确认出席。活动前让 OpenClaw 依次拨打每个嘉宾的电话，通过 AI 语音对话确认到场情况，最后汇总成一份报告。用的是 Telnyx 的语音接口，整个流程零人工介入。

Reddit→MVP 流水线。用 `Last 30 Days` 这个 Skill 挖掘 Reddit 和 X 上最近一个月的真实用户吐槽，整理出痛点，然后让 OpenClaw 直接写一个 MVP。比如，研究 OpenClaw 的用户反馈，发现“初始配置太难”是高频问题，Agent 直接就做了一个配置向导 Web 应用出来。

AI 收益追踪。每次科技公司财报前自动准备摘要，财报后推送分析和对比，永远不会漏掉关注的公司。

## 写在最后

说到底，OpenClaw 能干多少事，取决于你给它配了多少 Skills、设计了多少 cron 任务。它就像一个本来什么都不会但极其听话的员工。你得先告诉它能用什么工具、怎么做事，它才会越来越有用。

Skills 生态现在挺成熟了。官方的 [ClawHub](https://clawhub.ai) 上架了 1 万多个 Skill，直接 `clawhub install <skill-name>` 一条命令就可以安装。[`VoltAgent/awesome-openclaw-skills`](https://github.com/VoltAgent/awesome-openclaw-skills) 是社区维护的精选列表，按分类整理了数千个 Skill，找灵感比直接搜 ClawHub 更快。

当你碰到问题时，不妨到这里搜一搜，说不定就能找到你想要的。

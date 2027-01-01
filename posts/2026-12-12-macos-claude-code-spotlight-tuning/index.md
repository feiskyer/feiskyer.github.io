---
title: "Mac 多开 Claude Code 卡死爆盘：先关这两个开关"
description: "Mac 上同时开多路 Claude Code 和 Codex 时 CPU 飙高、硬盘被系统数据吃掉几百 G？元凶是聚焦索引 mds_stores 和 Time Machine 本地快照。把代码目录加入聚焦隐私列表、用 tmutil 排除快照，再升级 Claude Code，一分钟让负载降下来。"
url: "https://feisky.xyz/posts/2026-12-12-macos-claude-code-spotlight-tuning/"
author: "Pengfei Ni"
date: 2026-12-12T10:00:00+08:00
lastmod: 2027-01-01T19:36:07+08:00
tags: ["Claude Code","Codex","Mac","AI 编程","效率工具"]
license: "CC BY-SA 4.0"
---

# Mac 多开 Claude Code 卡死爆盘：先关这两个开关

我发现不少在 Mac 上同时开多路 Claude Code 或 Codex 的朋友，最近都碰到了同一个问题：终端挂三四个并行会话跑一会儿，风扇就转得停不下来，2T 硬盘还莫名被“系统数据”耗掉几百 G。

一位 Claude Code 的开发者排查出了原因：把 CPU 耗光的不是终端本身，而是 macOS 自带的 `mds_stores`（聚焦索引，长期占着 60% –120% CPU）和 Time Machine 本地快照。几个 Agent 在后台每秒高频改写 `node_modules`、`.git` 和临时分支，系统就在后面立即重建索引、不停生成本地历史快照，甚至 2T 硬盘快照就耗掉 800G。

花一分钟做完下面两步，机器负载就能降下来。

第一步，打开“系统设置 → 聚焦 → 搜索隐私”，点左下角加号把放代码的总目录（比如 `~/Code` 或 `Projects`）加进去。网传在目录里建 `.metadata_never_index` 空文件的做法，在新版 macOS 子目录里经常失效，还是直接修改系统隐私列表最稳定，排除后 `mds_stores` 占用直接降回 10% ：

![macOS 聚焦搜索隐私列表中排除代码目录](https://feisky.xyz/images/2026-12-12-macos-claude-code-spotlight-t-01-macos-spotlight-privacy.jpg)

第二步，在终端把代码目录移出本地快照，再把 Claude Code 升级到最新版本：

```bash
tmutil addexclusion ~/Code
tmutil listlocalsnapshots /
claude update
```

![Claude Code 新版本在 macOS 上内存占用降低 59%、CPU 降低 43%](https://feisky.xyz/images/2026-12-12-macos-claude-code-spotlight-t-02-claude-code-bun-aot.jpg)

不用担心关掉聚焦索引会影响 AI 读代码：关掉后只是访达右上角搜文件名不再扫这个目录，Claude Code 和 Codex 底层搜代码调的都是 `rg`，一点影响都没有。

---
title: "AI Infra"
description: "Feisky 的 AI 基础设施文章合集：在 Kubernetes 上运行 AI Agent 与 GPU 工作负载，包括多租户 Agent 运行时、沙箱隔离、凭据与网络边界、GPU 调度与训练推理平台，以及 CetiRun、TauGrid 两个开源项目。"
---

我从 Kubernetes 和云原生一路做到 AI Infra。这里关注的是 Agent 和模型怎么在生产环境里**大规模、安全地跑起来**：隔离、凭据、网络、调度、恢复和多租户，而不只是单机上的 demo。

**从这里开始读：**

- [Agent 怎么大规模安全地跑起来？从 Anthropic 平台负责人点名的四个新问题说起]({{< relref "posts/2026-10-29-agent-runtime-new-problems.md" >}})
- [在多租户 Kubernetes 集群上大规模安全部署 AI Agent]({{< relref "posts/2026-09-13-在多租户Kubernetes上大规模保护AI-Agent的安全.md" >}})（KubeCon China 2026 分享）
- [CetiRun 正式开源：面向多用户常驻 AI Agent 的 Kubernetes 运行时]({{< relref "posts/2026-11-24-cetirun-open-source.md" >}})
- [Managed Agents 架构拆解：Anthropic 给 Agent 造了一套 K8s]({{< relref "posts/2026-04-09-Anthropic给AI-Agent造了一套Kubernetes.md" >}})
- [开源 TauGrid：Kubernetes 上的云原生 GPU 基础设施]({{< relref "posts/2026-09-01-TauGrid正式开源.md" >}})
- [Kubernetes 迎来智能体时代：Agent Sandbox 解决 AI 代码执行安全难题]({{< relref "posts/2025-11-12-Kubernetes迎来智能体时代-Agent-Sandbox解决AI代码执行安全难题.md" >}})

下面是全部文章，按时间倒序。

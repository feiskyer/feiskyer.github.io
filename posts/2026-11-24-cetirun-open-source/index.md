---
title: "CetiRun 正式开源：面向多用户常驻 AI Agent 的 Kubernetes 运行时"
description: "CetiRun 正式开源：一个面向多用户、常驻 AI Agent 的 Kubernetes 运行时。文章讲清 Agent Harness 与 Agent Runtime 的分工、四个核心 CRD、凭据与网络的四道外置边界、会话恢复与多租户隔离的设计取舍，以及在 AKS 上落地的部署方式。"
url: "https://feisky.xyz/posts/2026-11-24-cetirun-open-source/"
author: "Pengfei Ni"
date: 2026-11-24T10:00:00+08:00
lastmod: 2026-12-20T08:31:46+08:00
tags: ["AI Agent","Agent Runtime","Kubernetes","AKS","CetiRun","开源","AI Infra"]
license: "CC BY-SA 4.0"
---

# CetiRun 正式开源：面向多用户常驻 AI Agent 的 Kubernetes 运行时

九月份的时候，我发过一篇 KubeCon China 2026 的分享文字版[《在多租户 Kubernetes 集群上大规模安全部署 AI Agent》](https://mp.weixin.qq.com/s/x8g9VRq4DTj4ZzJFluApNQ)，介绍了我们在 AKS 上搭建的多租户 Agent 平台，也在文末提到计划把这套核心能力完整开源。今天算是来还愿了，这套系统已经以 CetiRun 的名字正式开源。

个人在笔记本上跑一个 AI Agent 并不复杂，自己启动、盯着它干活、用完合上电脑就行。但团队真正想用的是另一类 Agent：它们需要连续运行几周，接入真实的代码仓库和云资源，人在下班离线以后还要继续推进任务。

当一个组织里几十甚至上百位工程师都需要这样的常驻 Agent 时，孤立的本机方案就撑不住了。隔离、身份、凭据、预算和日常运维等会立刻成为组织团队要解决的首要问题。

我们开源 CetiRun 就是为了把这些问题收进一套统一的基础设施里。CetiRun 是一个运行在 Kubernetes 上的自托管开源 Agent Runtime，支持直接运行 Hermes、OpenClaw 等各种内置 Agent，也支持接入团队自己的自定义 Agent。

仓库里已经内置了 Claude Code、Codex CLI、GitHub Copilot CLI、Pi Agent 和 VS Code Server 的接入示例。在 CetiRun 上，每个 Agent 都有独立的 Namespace、默认基于 Kata VM 的隔离环境、持久化数据卷和专属的 AI Token，外部服务的凭据则由独立的 Broker 保管，不进入 Agent 容器。

CetiRun 采用 MIT 协议开源，代码已经发布在 GitHub 的 `Azure/cetirun` 仓库，容器镜像和 Helm Chart 直接托管在 Microsoft Container Registry（MCR），完整文档也已经上线。今天的文章，我就来介绍一下 CetiRun 的定位、工作原理以及快速上手指南。

## CetiRun 是什么

在九月份那篇文章里我提到过一个判断：Agent 的运行逻辑和运行治理应该拆成两层。上层是 Agent Harness，也就是理解任务、规划步骤和调用工具的循环，Hermes、OpenClaw、Claude Code、Codex 以及各团队自研的 Agent 都属于这一层。

下层则是 Agent Runtime，负责解决这些 Agent 如何在共享基础设施上长期、可控、安全地运行。CetiRun 只做下面这一层，它不是新的 Agent 框架，也不是大模型，对上层的 Harness 保持中立。

![Harness vs Runtime](https://feisky.xyz/images/2026-11-24-cetirun-open-source-harness-vs-runtime.png)

之所以要把隔离、网络策略、准入检查、模型网关和凭据代理全部放到 Agent 外面，是因为我们在实践中发现，任何写在提示词或 Harness 权限配置里的约束，只要 Agent 自己够得着，聪明的模型总能写段脚本绕过去。提示词和配置仍然可以用来引导行为，但它们不能充当安全边界，这也就是我们把治理能力下沉到 Runtime 层的原因。

具体到实际使用，CetiRun 同时服务普通用户和平台团队两类角色。

对普通用户，CetiRun 提供一个自服务 Portal。大家用 Entra ID 登录后，就可以创建属于自己的 Agent，默认是 Hermes，也支持 OpenClaw 或平台管理员审批过的自定义 Agent。

只有所有者本人能打开对应 Agent 的 Web UI、浏览器终端和远程桌面。关掉浏览器后 Agent 仍留在集群里继续运行，文件和记忆保存在独立的持久化卷中，重启、暂停或升级都不会丢失。

对平台团队，CetiRun 以 Kubernetes Operator 搭配一组共享服务的方式，运行在团队自己管理的 AKS 集群和 Azure 订阅里。Operator 负责把每个 Agent 的声明落地成独立的 Namespace、Pod 和安全边界。

AI Gateway、Agent Identity Broker 和 Connections MCP 则统一承接所有 Agent 的模型调用与外部账号授权。默认开启的运维 Agent CetiAdmin 同样运行在 CetiRun 之上，用来辅助排查平台异常。

CetiRun 的整体架构如下图所示：

![CetiRun 整体架构](https://feisky.xyz/images/2026-11-24-cetirun-open-source-architecture.png)

## 工作原理

CetiRun 背后是一套原生的 Kubernetes 控制面。用户在界面上的创建操作和管理员配置的策略规则，最终都会写成集群级的自定义资源，由 Operator 持续协调集群状态使其与声明保持一致。

### 核心资源模型

为了把用户自助创建、团队共享配置和安全治理串联起来，CetiRun 在 `cetirun.microsoft.com/v1alpha1` API 组下引入了四个集群级 CRD：

* `Agent` 描述单个实例，包括所有者、Harness 类型或自定义镜像、所属 Team 与 Sandbox、模型访问来源以及暂停恢复等生命周期配置。
* `Team` 管理一组 Agent 共享的上下文、共享 Skills 以及团队级 Smart Routing 模型路由；需要严格管控的 Team 还可以绑定一份 `AgentPolicy` 和允许使用的 `Sandbox`。
* `AgentPolicy` 定义 Agent 的具体约束，覆盖允许使用的 Harness 类型、共享模型名单、AI Token 预算与速率限制、只读文件系统、网络出入口以及身份策略等等。
* `Sandbox` 定义底层执行规格，包括隔离类型、CPU 和内存资源以及持久化卷规格等。

基于这四个资源，CetiRun 里的 Agent 分为两条运行路径。如果创建时不选 Team，或者所选 Team 没有绑定策略，实例按标准 Agent 路径运行，遵循集群的部署默认值（默认值由管理员设定）。

如果加入绑定了策略的 Team，实例则进入受治理的 Sandbox Agent 路径，受 `AgentPolicy` 和 `Sandbox` 约束。四个资源之间的关系与两条路径的区别如下图所示：

![四个核心 CRD 与两类运行路径](https://feisky.xyz/images/2026-11-24-cetirun-open-source-crd-model.png)

### 隔离与访问控制

一个具体的 Agent 是怎么从声明变成隔离运行的实例的呢？当用户 `alice` 在 Portal 里创建一个 Hermes 实例时，Portal 会向 Kubernetes API 写入一份 `Agent` 资源：

```yaml
apiVersion: cetirun.microsoft.com/v1alpha1
kind: Agent
metadata:
  name: alice
spec:
  user:
    alias: alice
    displayName: Alice Example
  agent:
    type: hermes
  gatewayTokenSecretRef: gateway-token
```

Operator 监听到这份资源后，会自动为它协调出一整套独立对象，包括专属命名空间 `cetirun-alice`、单副本 StatefulSet、持久化数据卷（默认 100Gi）、NetworkPolicy、入口路由 `https://<domain>/ui/alice/` 以及这台 Agent 独占的 AI Gateway 虚拟 Key。

用户暂停 Agent 时，Operator 会把 StatefulSet 副本数缩容到零并保留数据卷，恢复后直接接续此前的文件和上下文。

实例跑起来之后，隔离和访问边界全部落在容器外面。默认情况下，Agent Pod 使用 `kata-vm-isolation` RuntimeClass，让 Harness、工具和下载的代码都运行在独立的 Kata 虚拟机中，不与宿主机共享内核，就算误删了目录也只影响自己那份数据卷。

在网络和接入层面，CetiRun 同时加了三道控制：

* 出站网络方面，默认 NetworkPolicy 允许访问公网 IPv4，但会直接封禁私网段和链路本地地址，包括云主机元数据地址 `169.254.169.254`。
* 集群运维入口方面，每个 Agent 命名空间默认会生成一条 `ValidatingAdmissionPolicy`，拒绝针对该命名空间的 `kubectl exec` 连接。
* 用户访问入口方面，Istio Ingress Gateway 上的过滤器在 OAuth2 Proxy 完成 Entra ID 登录后，会向 Portal 的内部鉴权端口核对当前登录用户是不是该 Agent 的所有者。Portal 比对的是经过校验的 Entra 租户 ID 和对象 ID，非所有者请求直接返回 HTTP 403。

### 模型与凭据管理

长期运行的 Agent 有两类高风险高成本操作：一是调用大模型，二是代表人去操作外部系统。CetiRun 的做法是把这两类调用的真实密钥和长期凭据全部留在 Agent 外面。

模型调用统一走 AI Gateway。上游大模型提供商的 API Key 只保存在网关侧，Agent 拿到的是一把绑定到自身实例的虚拟 Key，上面记录了允许访问的模型列表、月度预算以及速率限制。

月度预算每月 1 号重置，花光后网关会直接返回 HTTP 402 拒绝后续请求。AI Gateway 还支持按复杂度做 Smart Routing，把简单请求路由到更便宜的模型，把复杂推理交给更强的模型，降低长期运行的模型开销。

如果用户想使用自己的 GitHub Copilot 订阅，CetiRun 会为对应 Agent 拉起一个独立的 Copilot 代理。登录态存在代理侧，只有用户自己的 Agent 能够使用这个订阅的模型。

外部账号凭据则分场景处理。如果直接把用户本人的 Token 塞进 Agent 容器，Agent 就会拿到用户的全部权限，审计日志里也分不清哪步是人做的、哪步是 Agent 做的。

针对 Azure 资源访问，CetiRun 支持为每个实例分配独立的 Microsoft Entra Agent Identity。它初始没有任何权限，由资源所有者按需授权，Azure 审计日志里也会直接显示该 Agent 为调用方。

针对 GitHub、Gmail 和 Google Calendar 等外部服务，所有者在 Portal 里将账号连接到指定 Agent，加密后的凭据由 Agent Identity Broker 保管（密钥受 Azure Key Vault 保护）。

Agent 需要操作这些服务时，通过 Connections MCP 发起调用，再由 Broker 签发短期 Token 交给 Connections MCP 代为访问，长期凭据始终不进入 Agent 容器。

整个数据面的控制边界如下图所示：

![单 Agent 请求路径与四道外置边界](https://feisky.xyz/images/2026-11-24-cetirun-open-source-request-and-credentials.png)

### 团队策略与 Skill 共享

前面提到的默认隔离和网关能力对每个标准 Agent 都生效。那如果某个研发或研究团队需要更严格的成本、模型和网络管控，应该怎么配置呢？CetiRun 通过 policy-bound Team 提供了按需加入的治理机制。

平台管理员在 Portal 或 Kubernetes 中创建一份 `AgentPolicy` 和对应的 `Sandbox`，再把它们绑定到某个 `Team` 上。用户创建 Agent 时可以自由选择加入该 Team，也可以不选任何 Team，因此策略只对加入受策略约束 Team 的 Agent 生效。

下面这份 `AgentPolicy` 限制该团队只能使用 OpenClaw 和一个指定的共享模型，单实例月预算封顶 100 美元，并强制开启只读根文件系统：

```yaml
apiVersion: cetirun.microsoft.com/v1alpha1
kind: AgentPolicy
metadata:
  name: research
spec:
  harnesses:
    allowed: [openclaw]
  modelAccess:
    sharedModels:
      allowed: [example-model]
    gatewayBudget:
      defaultMonthlyUSD: "100"
      maxMonthlyUSD: "100"
  security:
    readOnlyRootFilesystem: true
```

Operator 会把策略里的网络规则编译成 `CiliumNetworkPolicy`，同时把预算和速率限制同步到该 Agent 的 AI Gateway 虚拟 Key 上。所有针对这四个资源的写入，也会经过 Sandbox Admission Webhook 校验。

团队协作还有一块很常见的问题是 Skill 和记忆的边界。通过可选的 Skill Marketplace 组件，受策略约束的 Team 可以从 Git 仓库将评审通过的 Skill 发布为不可变版本，只读挂载给团队里的 Agent 使用。

与此同时，每个 Agent 的私有 Memory 仍然保存在各自的持久化卷里，不会在团队内部共享。团队共享的是经过验证的方法，而不是私人的对话状态。

## 快速上手

CetiRun 提供了一整套平台级部署 Helm Charts。安装平台前，集群需要准备几项基本条件：

* Kubernetes 1.37 及以上版本，以及带有外部入口网关的托管 Istio。
* Kata 节点池、Cilium 网络插件以及 Workload Identity。
* 用于 Portal 登录的 Microsoft Entra ID 应用，以及供 AI Gateway 对接的上游模型接口和 API Key。

仓库的 `infra/cluster` 目录提供了创建 AKS 集群的 Bicep 模板，部署前务必先根据自己的预算和配额修改参数文件。

准备好前置依赖后，可以通过 MCR 上公开的 Helm Chart `cetirun-platform` 一次性安装 Operator、Portal、AI Gateway 以及 Connections MCP 等所有 CetiRun 组件：

```bash
helm install cetirun-platform oci://mcr.microsoft.com/aks/ai-runtime/cetirun/helm/cetirun-platform \
  --namespace cetirun-system \
  --values platform-values.yaml
```

`platform-values.yaml` 的完整配置和前置步骤可以参考官方文档的 Helm 安装指南。

安装完成后，登录 Portal 创建你的第一个 Agent（默认每人可建 1 个实例）。当然也可以使用 kubectl 查看实例就绪状态：

```bash
kubectl get agents.cetirun.microsoft.com
```

如果你的团队暂时还没准备部署整套 CetiRun 平台，其实也可以先从子组件切入。比如，仓库里的 `app/cetirun-ai-gateway/chart` 支持独立安装，能直接为你现有的 Agent 提供统一的模型入口、虚拟 Key、预算控制和 Smart Routing。

另外，CetiRun 对上层 Harness 保持中立。任何自定义容器镜像，只要遵循简短的接入契约（使用非 root 用户、兼容只读根文件系统，按需暴露一个 OpenAI 兼容对话接口或 Web UI），并由平台管理员把镜像 digest 加进 Operator 的审批列表，就能作为 Custom Agent 运行起来。

仓库的 `examples` 目录下已经内置了几个可以直接参考的示例：

| 示例目录 | 演示内容 |
| --- | --- |
| `examples/coding-agents` | 将 GitHub Copilot CLI、Claude Code 和 Codex CLI 分别封装为三个独立的 Custom Agent |
| `examples/pi-agent` | 运行 Pi 编程 Agent，提供浏览器终端与 OpenAI 兼容的 HTTP 适配层 |
| `examples/vscode-server` | 在浏览器里提供 VS Code 编辑器，其中 Copilot Chat 通过 AI Gateway 调用模型 |

比如在 `examples/coding-agents` 里，把 Claude Code 封装成隔离运行的 Custom Agent，只需在审批镜像 digest 后提交下面这样的声明，命名空间、数据卷、浏览器终端和 AI Gateway 虚拟 Key 都会由平台自动配齐：

```yaml
apiVersion: cetirun.microsoft.com/v1alpha1
kind: Agent
metadata:
  name: coding-claude
spec:
  team: "<existing-team>"
  user:
    alias: "<your-user-alias>"
    displayName: "<your-display-name>"
  modelAccess:
    sharedModels: true
    githubCopilot: false
  agent:
    type: custom
    image: "registry.example.com/team/cetirun-claude@sha256:<approved-digest>"
    username: vibe
    port: 8080
    webUI: false
```

## 后续规划

CetiRun 目前还处于早期阶段，项目还在快速迭代中。官方文档的 Roadmap 列出了接下来重点推进的几个方向：

* 更多执行底座：在 AKS 之外，支持运行在带 KVM 或 Firecracker 的自管 Kubernetes 集群上，降低对单一云环境的依赖。
* 用量报表：在 Portal 里按 Agent、用户和 Team 维度直接展示模型费用与使用情况，不用再去翻 AI Gateway 控制台。
* 共享 Agent 池：提供面向无头、队列驱动任务的多副本无状态模式，不绑定私有数据卷和入站路由，共享统一网关凭证并按任务记录开销。
* 审批式运维：在 Portal 中增加审批环节，让 CetiAdmin 提出的平台变更必须经过管理员确认后才真正执行。

## 下一步

如果你正在考虑怎么给团队部署常驻 AI Agent，或者已经在 Kubernetes 上搭过类似的基础设施，欢迎来尝试 CetiRun。

项目刚刚开源，很多设计和工程细节都还在打磨中。遇到任何问题或者觉得哪些边界设计得不合理，欢迎直接提 issue、提 PR，也欢迎把你常用的 Agent 接进来试试。

相关链接：

- 代码仓库：<https://github.com/Azure/cetirun>
- 官方文档：<https://azure.github.io/cetirun/>

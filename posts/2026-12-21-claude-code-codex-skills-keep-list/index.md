---
title: "Codex Skill 年终盘点：模型这么强了，哪些还值得装？"
description: "Codex Skills 年终盘点：模型变强后，Superpowers 等流程型 Skills 反而拖慢小任务、浪费 Token。结合 RELAI 实测与 Uber 盲评，讲清 Codex 如何查找和加载 Skills、怎样停用或改为手动调用，并分享我每天在用的 7 个 Skills。"
url: "https://feisky.xyz/posts/2026-12-21-claude-code-codex-skills-keep-list/"
author: "Pengfei Ni"
date: 2026-12-21T10:00:00+08:00
lastmod: 2027-01-01T19:36:07+08:00
tags: ["Codex","Agent Skills","AI 编程","效率工具"]
license: "CC BY-SA 4.0"
---

# Codex Skill 年终盘点：模型这么强了，哪些还值得装？

又到一年年底了，按照惯例是时候做个年终盘点了，就从日常用的 Codex 开始吧。模型没得说，GPT-6.3-Astra 相比 GPT-6.2 是质的提升，建议所有用 OpenAI 模型的人都升级到 GPT-6.3-Astra。值得一提的是 Skills。

三月份的时候，我分享过[《十个顶级 Claude Code Skills，装上就不想卸》](https://feisky.xyz/posts/2026-03-12-十个顶级claude-code-skills/)，那时候模型还不够强大，无论是 Claude 模型还是 GPT 模型，都需要额外的规则去指导模型完成日常任务。

九个月过去了，再去看日常最常用的 Skills，当初推荐的这些，现在居然一个都不在我的日常工作流中了。

我扫描了一下开发机上的 Skills 目录和收藏的第三方 Skills 库，一共 3800 多个 `SKILL.md`，同名的就有 199 个。虽然数量看着多，但其实我配置给 Codex 自动加载、每天都在用的只有这 7 个：

- `grill-me`：任务开始前跟 AI 讨论清楚需求和边界；
- `claude-skill`：必要时调用 Claude Code 独立审核，主要是用在文档上；
- `handoff`：碰到额度上限或换会话前，先写一份交接单；
- `github-review-pr`：GitHub PR 审核，跑在每个 PR 上；
- `deep-research`：日常调研，生成带出处的报告；
- `nanobanana-skill`：图片生成和编辑；
- `skill-router`：其他的 Skills 都挪出 Codex 配置，需要的时候再去加载。

前几个都在我的公开仓库 `feiskyer/codex-settings` 里，用 Codex 自带的插件命令就能装：

```bash
codex plugin marketplace add feiskyer/codex-settings
codex plugin add codex-settings@codex-settings
```

今天的文章，我想展开讲一讲，当初的那些 Skills 为啥被移出了日常清单。

## 流程型 Skills，把小任务也拖进了整套流程

三月那篇推荐的 Skills 虽然说是 Claude Code 的，其实我也全部配置给了 Codex。

这一年我装过的流程型 Skills 也不少，比如 `Superpowers`、`mattpocock/skills`、`Planning with Files` 和 `Ralph Loop`，它们都是把头脑风暴、拆任务、先写测试、逐轮检查这些步骤固定下来，让模型照着一步步走。模型自己规划长任务、检查结果还不太稳的时候，有这套流程兜底，确实能避免不少返工问题。

五月份 Codex 上线 `/goal` 之后，我先把 Claude Code 上的 Ralph loop 卸了，详细过程写在了[《Codex /goal 上线后，我把 Ralph loop 卸了》](https://feisky.xyz/posts/2026-05-08-codex-goal/)里。

到了九月份，我把日常工作从 Claude Code 整体迁到了 Codex。踩到的一个坑是，给 Claude Code 写的 Skills 直接挪到 GPT-6 上会过度约束模型的能力，质量掉得很夸张，这段经历我也写在了[《从 Claude 全面迁到 GPT-6 + Codex，踩完坑之后的经验分享》](https://feisky.xyz/posts/2026-09-22-gpt6-astra-skills-prompts/)里。

后来模型越来越强，问题就反过来了。很多任务几步就能改完，根本不需要完整走一遍流程，可只要这些 Skills 还装着，任务就会被拉进它们内置的那一整套步骤里，执行慢了很多不说，还白白浪费掉不少 Token。

问题出在哪？看一眼 `Superpowers` 的 Skill 描述就知道了。它的头脑风暴 Skill 里写的规则是：只要是有创造性的活，动手之前都必须先用它，所以加功能、改逻辑都算在内。

入口的 `using-superpowers` 更进一步，只要有 1% 的可能用得上，就必须先调用 Skill，哪怕模型只是想先问你一个问题。

![装着 Superpowers，改个小功能也要先走完整套流程](https://feisky.xyz/images/2026-12-21-claude-code-codex-skills-keep-01-small-task-full-flow.png)

这些规则本来是写给上一代模型的，为的是防止它跳步骤。可放到现在的模型上，就等于每改一个小功能，都要先开一轮头脑风暴。

碰到这个问题的也不只是我。RELAI 拿 6 个高星的通用编程 Skills，在 15 个真实的修 Bug 任务上一共跑了 1,260 次，`superpowers` 和 `mattpocock/skills` 都在里面。

其中 Codex 配 GPT-6.3-Astra 这一组，正好是我现在日常用的组合。不装 Skills 的时候，45 次里有 20 次能达到可合并的标准；装上 `superpowers` 之后是 18 次，装上 `mattpocock/skills` 是 19 次，反而都变少了。

而且这 6 个 Skills 全都让单次运行变贵了，涨幅从 6% 到 138% 不等。

他们给的解释是，这些 Skills 教的都是复现问题、先写测试、再做验证这类通用流程，现在的模型本来就会。加上去只会多出轮次和账单，每个仓库自己的规矩和工具，通用 Skills 反倒补不上。

Anthropic 前不久的工程博客也是差不多的意思，模型变强之后，要把旧的规则和流程拿掉。他们自家的 Claude Code 就为 Opus 5 和 Fable 5 删掉了八成以上的系统提示词，同时评测还不掉分。

至于哪些 Skills 值得留下来，可以参考 Uber 的做法。他们内部的 Skills 市场一年涨到了 5,000 多个，团队拿真实的请求做了开关盲评。

跑数仓查询的那个 Skill，开着的时候有 87% 的回答胜出，关掉之后工具报错是开着时的 6 倍；而代码搜索和找工具这两类 Skills，胜率只有 49% 和 48% ，Uber 的结论是这些事模型自己已经会了。

![Uber 开关盲评：跑数仓查询的 Skill 有用，代码搜索和工具发现模型已经会了](https://feisky.xyz/images/2026-12-21-claude-code-codex-skills-keep-02-uber-skill-ablation.png)

效果最好的那些，都是能够提供模型自己不会的能力的，比如内部文档、跑数仓查询的通道等等，之前那些通用流程都可以清理掉了。

## Codex 是怎么查找和加载 Skills 的

Codex 会从这几个地方查找 Skills：用户目录下的 `~/.agents/skills/`，从当前目录一直往上到仓库根目录的每一个 `.agents/skills/`，再加上自带的 `skill-creator` 这类系统 Skills。要是有同名的 Skills，Codex 不会合并它们。

除了放在目录里，Skills 还会跟着插件一起装进来。一个插件通常会打包好几个 Skills，装上之后默认全部可用，像我自己的 `codex-settings` 就是整包装的，里面的 Skills 都开着。

还有一个很容易被忽略的地方，`~/.agents/skills/` 并不是 Codex 独占的，Cursor、Gemini CLI、OpenCode 等几十个 Agent 也把它当成全局的 Skills 目录，别的工具也会往里面装 Skills。

所以如果你只想在 Codex 里停用某个 Skill，别直接去挪文件，不然别的工具也跟着用不了。

每次开新会话，Codex 都会先把能用的 Skills 列成一张清单放进上下文，模型再根据这张清单，决定要不要去读某个 `SKILL.md` 的全文。

从 0.176.0 开始，这张清单默认只带名字和位置，不再带描述了。这样的好处是，会话开始的提示词能短很多，免得无关的描述引起误触发。

这张清单的长度也有上限，默认最多占上下文窗口的 2% ，超出之后会丢掉一部分 Skills，而且只给一条警告。换句话说，装得越多，就越可能有 Skills 连清单都进不去。

![Codex 开新会话时只放一张 Skills 清单，超出上限的会被丢掉](https://feisky.xyz/images/2026-12-21-claude-code-codex-skills-keep-03-codex-skill-list.png)

## 低频使用的 Skills 怎么办

当然了，除了这 7 个 Skills 之外，其他的 Skills 并不是完全用不到了，只是它们的使用频率大大降低了。

对于那些不常用、又怕它乱触发的 Skills，Codex 实际上提供了两个开关：

第一个开关是只允许手动调用。在 Skill 的目录里放一个 `agents/openai.yaml`，加上下面这一段：

```yaml
policy:
  allow_implicit_invocation: false
```

这样 Codex 平时不会自动调它，只有你手动敲 `$` 加上 Skill 名字，或者从 `/skills` 里选中时才会执行。

第二个开关是不动文件，只对 Codex 停用。在 `~/.codex/config.toml` 里加上下面这一段配置：

```toml
[[skills.config]]
name = "brainstorming"
enabled = false
```

按 `name` 停用会把同名的所有 Skills 一起停掉；只想停其中一份，就把 `name` 换成 `path`，填上对应 `SKILL.md` 的绝对路径。

Skills 放在哪里，也建议按使用频率分开。所有项目都用的放 `~/.agents/skills/`；只在某个仓库里用的，就放进这个仓库的 `.agents/skills/`，跟着 Git 仓库一起走。

比如我在[《推荐做 AI 编程的时候配齐这套验收机制》](https://feisky.xyz/posts/2026-11-30-agent-e2e-verification/)里给的 `e2e-verify` 模板，每个项目的实际验证步骤都不一样，放到全局很容易出错。

对于我来说，我用的是第三种方法，把不常用 Skills 都放在另一个 `~/skill-library/` 目录中，同时配置一个 `skill-router` Skill。`skill-router` 手动触发，内容也很简单，就是到 `~/skill-library/` 目录找用户想要使用的 Skill 然后加载执行。

## 这 7 个 Skills，我平时是怎么用的

### 1. grill-me：开工前把需求和边界聊清楚

现在模型写代码已经很快了，大部分返工是因为动手前边界没说清楚。`grill-me` 只能手动调用，敲 `$grill-me` 之后，能从代码里查到的事实它会自己去查，剩下的问题一次只问一个，每个问题还会附上推荐答案。

三月那篇里我用得最多的，其实是 `Superpowers` 的头脑风暴。`grill-me` 管的是类似的场景，区别在于它不会每个任务都自己跳出来，需求本来就清楚的小改动，也就用不着开它了。

### 2. claude-skill：调用 Claude Code 独立审核

让同一个模型去审它自己刚写完的东西，很容易漏掉它本来就没想到的地方。

所以写完重要的文档或代码，我会用 `claude-skill` 调用无头模式的 `claude -p`，让 Claude 独立再审一遍。权限按任务给最小的，纯审查就只给只读。

### 3. handoff：换会话前先写交接单

Agent 干活的时候，要是改到一半碰到额度上限，或者想换个干净的新会话接着做，最费劲的就是把已经排除过的方案重新交代一遍。

换会话前敲一下 `$handoff`，它会把目标、进展、卡住的地方和排除过的路，脱敏后写进临时目录里的一份交接文档，新会话读完就能接上。

之前推荐的 `Planning with Files` 是把计划和进度一直写在文件里，而 `handoff` 只在换会话时写一次，平时不占用流程。

### 4. github-review-pr：每个 PR 都跑一遍

以前让 AI 审 PR，它经常一口气给出二十条命名建议，真正会出事的问题反而可能会被漏掉。

现在每个 PR 我都会跑一遍 `github-review-pr`。它只审 GitHub 上的 PR，不碰本地还没提交的改动；项目规范按目标分支的版本来读，防止 PR 连规则一起改了，给自己放行。

扫出来的问题要同时满足置信度 75 以上、严重度 P0 或 P1，才会写进审查结果中。

### 5. deep-research：日常调研，生成带出处的报告

平时要查一个新组件或新协议的坑，搜索结果的前两页大多是互相转抄的简介，真正有用的细节都藏在源码、Issue 和一线的讨论里。

`deep-research` 会先把问题拆成互不重叠的几块，交给几个 Codex 子任务分头去翻原始资料，最后再由主会话核对来源，汇总成一份带出处的报告。

### 6. nanobanana-skill：图片生成和编辑

配图我用的是 `nanobanana-skill`，它调用 Gemini 的 Nano Banana 3 来生成或修改图片，抠透明背景、放大图片这些也都能做。

不过架构图、流程图这类框图，我不交给它。图像模型画出来的字容易糊，后面也不好改，还是用 tldraw 或者代码来画更可靠。

### 7. skill-router：其他 Skills 用到时再加载

最后一个是我本地的，没有公开，但其实很简单。

我把不常用 Skills 都放在了 `~/skill-library/` 目录中，真正需要用的时候再手动调用 `skill-router` 去按照关键词查找并加载对应的 Skills 执行。

![每天在用的 7 个 Codex Skills，其他的用 skill-router 按需加载](https://feisky.xyz/images/2026-12-21-claude-code-codex-skills-keep-04-daily-codex-skills.png)

## 写在最后

说不定几个月之后，RSI（递归自我改进）实现闭环，新的模型能够自主完成的任务又强一大截，这些 Skills 也不需要了。

其实到那时候，用不上的也不光是 Skills。模型能力肯定会慢慢超越我们当中的绝大多数，很多工作也就不需要人来做了。所以顺利的话，以后可能从每周工作五天变成每周工作两天；要是这一点实现不了，可能就会带来大规模的裁员。

不过这些都是后话，眼下我建议每次升级模型之后，都把自动加载的 Skills 重新过一遍，用不上的直接停掉，不常用的改成手动调用。

参考链接：

- Codex 官方 Skills 文档：<https://developers.openai.com/codex/skills>
- RELAI 6 个热门编程 Skills 实测：<https://relai.ai/blog/1-2m-github-stars-6-skills-most-made-claude-code-codex-and-antigravity-worse>
- Anthropic 工程博客 Unhobbling agent harnesses：<https://claude.dev/blog/unhobbling-agent-harnesses/>
- Uber Skills 治理博客：<https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/>
- Superpowers 头脑风暴 Skill：<https://github.com/obra/superpowers/blob/main/skills/brainstorming/SKILL.md>
- skills 安装工具支持的 Agent 目录：<https://github.com/vercel-labs/skills/blob/main/docs/agents.md>
- 我的 Codex Skills 仓库：<https://github.com/feiskyer/codex-settings>

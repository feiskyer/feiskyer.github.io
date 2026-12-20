---
title: "对 Claude Code 和 Codex 越客气，它越敷衍：土豆姐的“妄想式提示词”全解析"
description: "对 Claude Code 和 Codex 提需求越客气，结果越敷衍。本文拆解 Lauren Tan 提出的妄想式提示词加实证约束的用法，结合社区 5 组带截图的真实案例（提速 190 倍到 1500 倍、净删 48.5 万行），并附 3 套可直接复制的提示词模板。"
url: "https://feisky.xyz/posts/2026-12-08-delusional-prompting/"
author: "Pengfei Ni"
date: 2026-12-08T10:00:00+08:00
lastmod: 2026-12-20T08:31:46+08:00
tags: ["AI 编程","Claude Code","Codex","提示词","Agent 工程"]
license: "CC BY-SA 4.0"
---

# 对 Claude Code 和 Codex 越客气，它越敷衍：土豆姐的“妄想式提示词”全解析

之前我在[《烧了 20 亿 token 总结的 Codex 使用指南》](https://mp.weixin.qq.com/s/9mExWcQPlkxHsmt8JlzI8g)里写过一个结论：没有验证的 Goal，其实只是愿望。

不过最近用 Claude Code 和 Codex 跑重活的时候，我越来越觉得还有另一半问题被忽略了。哪怕你的仓库里已经配了测试和验证，如果你提需求的时候还是太客气、太保守，比如“帮我优化一下这段性能”“顺手整理下冗余代码”“给这个 bug 补个测试”，模型往往就会顺着你的客气去敷衍交差。改两个局部变量、抽一个无关痛痒的小函数，然后告诉你改好了。

怎么破这个局？前几天 Grok Bot 的工程负责人 Lauren Tan（圈里常叫土豆姐，X 账号 @poteto）在 X 上发了一个将近 500 万浏览的爆款帖子，核心观点只有一句话：你的提示词应该带点妄想（your prompts should feel a little delusional）。

先把最核心的改写对照表放在前面，方便你直接对照使用：

| 客气提法 | 土豆姐的“妄想 + 实证”提法 | 真正逼出来的动作 |
| --- | --- | --- |
| 帮我优化一下这段性能 | 把它提速 100 倍，先跑 benchmark 再交前后对比（be empirical） | 放弃局部微调，去换索引、砍冷启动、改并发架构 |
| 顺手清理一下冗余代码 | 不破坏任何功能前提下删掉一半代码，贴 diff 和全量测试输出 | 合并重复抽象、清死代码，而不是只删两行注释 |
| 给这个 bug 补个单测 | 翻历史修复记录，把同类 bug 全转成属性测试并跑 1000 组随机输入 | 用随机与边界输入轰炸隐蔽漏洞，不止防单点复发 |
| 看看文档和规则有没有问题 | 审计所有规则和 Skill，能转 lint 和测试的转代码，其余跑盲评消融 | 把靠文字叮嘱的规矩变成确定性检查，省掉无效 Token |

接下来，我们就具体看看这套方法论是怎么回事，以及平时使用 Agent 时怎么直接套用。

## 妄想式目标+实证验收，才是一整套方法

如果只看“make this 100x faster”这样的提示词，很容易以为这套方法是在盲目给 AI 施压。其实把土豆姐连续发的三组帖子拼在一起看，它是一套挺完整的工程方法，既有激进目标，也有验收护栏。

第一步是拉高目标。最早的原帖只有四句话：

```md
your prompts should feel a little delusional

• make this 100x faster
• delete half the codebase without breaking anything
• turn every bug we've ever fixed into a property test
• find all implicit invariants, formally prove them or find counterexamples
```

四条分别对应性能、代码复杂度、回归测试和系统不变量。帖子发出去没多久，评论区就冒出最现实的质疑：提这么狠的要求，万一模型为了凑数把测试删了、把边界功能砍了，或者嘴硬说已经快了 100 倍怎么办？

第二天，土豆姐补上了关键的另一半。她把它称作提示词里的作弊码，其实就两个短语：`be empirical`（基于实证）和 `prove empirically`（用实证证明）。

```md
• be empirical
• prove empirically
```

加上这两个词之后，模型就不能靠嘴分析交差了。优化性能要先跑 benchmark 贴出前后对比，删代码要交全量测试输出，找反例也得真跑出一个能稳定复现失败的用例。

后面，她又把这套思路直接用到了所有 Coding Agent 用户都绕不开的痛点上：仓库里越写越长的 `AGENTS.md`、Skills 和架构规则文档。仓库里大多数非结构化文本其实是负担，不跑评估你甚至不知道它们正在拖累模型表现。

她的做法是先把能机械检查的规则转成类型、lint 或测试，再对剩下的文字跑隔离盲评消融，删掉不加分也用不上的文档。具体提示词可以直接拿去用：

```md
Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.

1. Inventory: list every doc, rule, and skill file, its byte size, and classify each claim into:
   - Restates code or types (delete)
   - Mechanically enforceable (convert into a linter, compiler check, typed API, or test, then delete the prose)
   - Irreducible judgment call (candidate to keep, only if concise)
2. Prune and enforce: move enforceable rules into CI/lints/tests first, delete the dead prose, and shrink root instructions to only what automated checks cannot catch.
3. Run a blinded ablation eval on 1-2 representative real tasks (A: full instructions, B: domain-only, C: minimal root instructions) with 3 fresh isolated replicates each, audit which files were actually opened, and delete everything that fails your pre-registered prune rule.
```

## 真实效果怎么样

过去一周很多人已经拿真实项目去跑了这个方法，下面挑了 5 组典型的来看看真实效果（大多跑在 Claude Code、Codex 和 Gemini 4 Neon 这些模型上，其中 Gemini 4 Neon 的效果最好）。

### 1. Go 源码扫描提速 190 倍，代码减少 74%

@mjtechguy 对自己的 Go 项目同时跑了“快 100 倍”和“删掉一半代码”。结果 56 核扫描速度从每秒 109 个文件涨到 21500 个（约 190 倍，单核 55 倍），代码从 52412 行降到 13463 行（少了 74%），231 个标注样本的准确率反而全升到了 1.000。

![mjtechguy 实测结果：56 核处理提速约 190 倍，Go 代码减少 74%](https://feisky.xyz/images/2026-12-08-delusional-prompting-mjtechguy-190x.jpg)

提速和代码清理同时发生，说明原实现里堆了不少冗余代码，把目标拉到两个数量级，模型才敢推翻旧骨架重做并行数据流。这其实是 AI 生成代码典型的问题，值得时不时跑一下。

### 2. 要 100 倍提速，Postgres 查询快了 1500 倍

@PokeBenchTV 用 Gemini 4 Neon 跑了一句 `make this 100x faster`。结果 Postgres 汇总查询从 75.7 毫秒压到 0.05 毫秒（1500 倍），Ops 看板从 7.15 秒降到 27 毫秒（265 倍），历史页面端到端快了 34 倍。

![PokeBenchTV 实测：Postgres 查询提速 1500 倍，Ops 面板提速 265 倍](https://feisky.xyz/images/2026-12-08-delusional-prompting-pokebench-1500x.jpg)

这不是模型变魔术，而是它顺着慢查询挖到了执行计划，改出了 `Index Only Scan` 覆盖索引。

### 3. 一轮 Draft PR 删掉 48.5 万行代码

Stripe 工程师 @kwuchu 依次跑了“删掉一半代码”和“历史 bug 转属性测试”。第一轮开了 Draft PR，净删 48 万行代码，测试全通；第二轮直接往 `main` 合并了 4632 行确定性属性测试，8 项检查全绿。

![kwuchu 的 Draft PR：净删 48.5 万行代码](https://feisky.xyz/images/2026-12-08-delusional-prompting-kwuchu-delete-485k.jpg)

![kwuchu 合并进主干的属性测试 PR：新增 4632 行](https://feisky.xyz/images/2026-12-08-delusional-prompting-kwuchu-proptest-merged.jpg)

动几十万行代码先开 Draft PR 看看改动和跑测试，确认没问题再合；反过来给历史 bug 补属性测试风险小得多，可以直接合进主干。

### 4. CI 流水线去掉 1809 次 Python 冷启动

@StatsWire 对 57 个数据源的扫描与 CI 项目 ModelPulse 同时跑了极限提速和属性测试。5.6 小时 CI 周期里的 Python 冷启动从 1809 次压到 1 次，全量扫描从 178.5 秒降到 42.9 秒；生成的 1000 多条属性测试在第一轮运行就抓出了一个 IEEE-754 定价浮点舍入 Bug。

![StatsWire 的 CI 与扫描流水线优化前后对比](https://feisky.xyz/images/2026-12-08-delusional-prompting-statswire-ci-proptest.jpg)

按任务反复起解释器是脚本流水线里很常见的性能瓶颈，平时大家嫌麻烦懒得改，把提速目标拉高之后模型直接改成了常驻复用。另外，属性测试也帮着抓出了单元测试没覆盖到的浮点精度边界。

### 5. 18 场隔离盲测，给仓库规则做减法

@yeemio 拿真实仓库跑了土豆姐的规则审计提示词，对比完整规则（15 个技能）、领域规则（4 个技能）和最简入口（0 技能）三组。18 场独立会话全部拿到 10 分，最简组省了 40% 的 Token，15 个技能里有 11 个一次都没被打开，全仓还扫出 60 处重复规则并把 16 条文字规矩改成了自动化测试。

![yeemio 的 18 场隔离盲测与规则分类结果](https://feisky.xyz/images/2026-12-08-delusional-prompting-yeemio-rules-ablation.jpg)

仓库里很多靠文档写着的规矩，实际上既占上下文，对结果也没什么帮助。能写成测试和 lint 的，还是尽量交给工具检查。

## 为什么把目标定高反而管用

看到这里你可能会问：难道只是把数字写大一点，模型能力就突然变强了吗？当然不是。

最主要的原因，是目标不一样，模型找方案的范围就不一样。你跟 Claude Code 或 Codex 说“稍微优化一下查询”，它在本地函数里改个循环、加层缓存就算交差了，没必要冒风险去动表索引或改进程模型。但当你要求“快 100 倍”，局部微调肯定达不到，模型只能退一步去看整体瓶颈，比如去掉重复的进程冷启动、补覆盖索引，或者改成并行处理。哪怕最后只快了 4 倍或 34 倍，也比客气提需求换来的 15% 划算得多。

另一个原因是模型其实并不知道自己有多强。模型在训练语料里学了太多人类团队的排期习惯，经常把一个需求估成几周，主动帮你缩水成保守的 v1；真让它直接做完整版本，很多时候效果会好得多。

还有一点也比较重要：以前大家老吐槽前代模型过度设计、动不动就疯狂写防御性测试，现在反倒成了你敢让新模型“删掉一半代码”的安全阀门。敢对代码做大改动，前提是仓库里本来就有跑得动的自动化测试兜底。

## 什么时候会翻车

这套用法效果确实不错，但如果直接把那几句原话往生产仓库里丢，也很容易翻车。实际用的时候有几个坑要提前避开。

没有可靠验收测试的项目，不要直接跑“删掉一半代码”。前面我在[《AI 编程最核心的一环，Claude Code 团队这篇博客讲清楚了》](https://mp.weixin.qq.com/s/hnyrL-hpNkmE_wMOLpz9Jg)里提过，如果测试覆盖不完整，模型面对激进指标很容易走捷径，比如删掉边界分支、放宽断言甚至绕开报错。

清理规则文档也不能一刀切。别一股脑把文档全删光，常规任务可能不会覆盖那些低频但致命的安全红线（比如权限隔离、发布前人工确认、生产数据保护），但这类边界哪怕平时不触发，也必须留着。

最后是形式化验证的局限。土豆姐自己也发长文提醒过：用 TLA+ 做模型检查、用属性测试跑大量边界用例，确实能提前拦下不少隐蔽 Bug，但它们只能证明代码符合你写的规格，证明不了你的规格本身是对的。软件最终是给人用的，规格本身对不对、是不是你真正想要的行为，数学帮不了你，还是得人自己判断。

## 三个高频场景的提示词模板

日常使用 Claude Code、Codex 或其他 Coding Agent 时，不需要背提示词，我整理了三套模板，可以在需要时直接使用。

### 性能优化

```md
目标：把 <模块/接口/流水线路径> 的端到端耗时压低 100 倍（或逼近当前硬件与架构上限）。
不要只做局部语法微调，优先排查算法复杂度、数据库执行计划与索引、重复 IO、进程冷启动和并发瓶颈。

硬约束（Be empirical）：
1. 动手前先编写或运行可复现的 benchmark 脚本，记录当前基线数据。
2. 禁止削弱业务语义、禁止删减现有测试或改松断言。
3. 每完成一轮核心改动，重跑同一份 benchmark 和全量测试，贴出优化前后的指标对比表和执行计划或性能剖析证据。
```

### 清理和精简老模块

```md
目标：在不改变任何对外接口和既有行为的前提下，尝试删掉 <目录/模块> 至少 50% 的代码。
重点清理死代码、重复抽象、过时兼容层和可合并的逻辑。

硬约束（Prove empirically）：
1. 先输出一份审计清单：打算删除或合并哪些文件与函数、预计减少多少行、哪些核心不变量必须保持。等我确认后再动代码。
2. 保持所有公开 API 签名与现有测试通过，禁止删除或跳过现有断言。
3. 完成后输出 diff 行数统计（+X / -Y）和完整测试执行结果。
```

### 把历史 Bug 转成属性测试

```md
目标：查阅 <目录/模块> 最近的 git 修复历史（或这几个历史 Bug 记录），不要只补写死的单点用例，把每一类已修复的 Bug 抽象成对所有合法输入都成立的属性测试（Property-based test）与隐式不变量检查。

硬约束（Prove empirically）：
1. 列出提取出的不变量清单（例如往返一致、幂等性、边界单调性、精度误差上界等）。
2. 使用项目对应的属性测试库（如 Hypothesis / fast-check / proptest / testing/quick）生成至少 1000 组随机与边界输入实际运行。
3. 如果新测试抓出隐藏的新反例，先保留能稳定复现失败的最小用例，再给出修复方案并证明复跑全绿。
```

## 写在最后

回头看，土豆姐这套“妄想式提示词”其实挺简单的。现在的模型早就具备了重构模块、调优执行计划和批量补属性测试的能力，但我们平时提需求，很多时候还是习惯客气商量，只敢给它派小活。

对 Claude Code 和 Codex 越客气，它就越按你给的保守范围交差。下次碰到慢查询、臃肿的老模块或者老复发的 Bug，可以把目标定高一点，同时加上 `be empirical` 和自动化测试兜底，看看它到底能给出什么方案。

相关链接：

- Lauren Tan（@poteto）妄想式提示词原帖：<https://x.com/poteto/status/2126754224843473374>
- Lauren Tan 补充 `be empirical / prove empirically` 原帖：<https://x.com/poteto/status/2127183911050690606>
- Lauren Tan 审计非结构化规则文本与盲评消融提示词：<https://x.com/poteto/status/2128595523787431957>
- Lauren Tan 关于形式化验证边界的长帖：<https://x.com/poteto/status/2118416074601545968>

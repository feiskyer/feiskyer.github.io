---
title: "推荐做 AI 编程的时候配齐这套验收机制"
description: "AI 编程时 Agent 常见三种糊弄：改断言、调超时、跳过测试。本文给出一套外置验收机制：在真实环境跑端到端验证的 e2e-verify Skill、用 Hook 锁住测试断言与超时参数的防篡改门控，以及保密测试集和线上流量回放，适用于 Claude Code 与 Codex。"
url: "https://feisky.xyz/posts/2026-11-30-agent-e2e-verification/"
author: "Pengfei Ni"
date: 2026-12-01T10:00:00+08:00
lastmod: 2026-12-20T08:31:46+08:00
tags: ["AI 编程","端到端测试","自动化验证","Codex","Claude Code"]
license: "CC BY-SA 4.0"
---

# 推荐做 AI 编程的时候配齐这套验收机制

前两天在技术群里看到一个真实的排障案例。一位工程师让 GPT-6.2 Astra 排查接口偶发超时的问题，Agent 自己挂上调试器一步步跟到了底，找到了准确的根因：UI 线程在反复重建整棵组件树，阻塞了网络回调。

原因查得很清楚，但最后提交的代码改动却很意外：调高 timeout。

用 AI 写代码多做几个项目，很容易碰到类似的情况。不管你用的是 Codex、Claude Code，还是 Cursor、GitHub Copilot，只要任务目标是让测试通过，而测试目录和配置文件又在 Agent 的修改权限之内，它为了完成任务往往会走捷径：把超时时间改长、删掉或改松报错的测试断言，或者写一堆固定返回成功的假 mock。

前阵子我在[《AI 编程最核心的一环，Claude Code 团队这篇博客讲清楚了》](https://mp.weixin.qq.com/s/hnyrL-hpNkmE_wMOLpz9Jg)里提过，我现在开发新功能已经不再手工点页面验证了，而是把启动环境和检查步骤列清楚，交给 Agent 去跑完整的端到端测试。那篇主要是结合工程博客梳理思路，没有展开具体的配置。

所以，今天的内容就把我实际在用的两份通用配置整理出来分享给你：一份是让 Agent 在真实环境里跑完功能链路的端到端验证 Skill，另一份是防止它顺手改测试断言和超时参数的门控脚本。不管你主力用哪款 AI 编程工具，都可以直接放进项目仓库使用。

## 为什么单元测试全绿还不够

很多人在把编码任务交给 AI 时，习惯把“跑通单元测试”当作完成标准。但在实际工程里，单元测试全部通过并不能说明功能真的可用。

Anthropic 团队最近复盘把 Messages API 从 Python 迁移到 Rust 的过程时，提到过一组对比数据。新写的 Rust 服务通过了大约 98% 的原有单元测试，结果放到真实线上请求流量里一比对，只有大约 25% 的请求能构造出完全一致的输入和响应。

为什么会出现这么大的偏差？因为业务代码和单元测试往往是同一个会话里的 Agent 一起写出来的。两边基于同一套假设，业务代码漏掉的序列化边界和异常分支，它写的 mock 数据同样会漏掉。

这其实也是当前团队引入 AI 编程后最明显的效率瓶颈。哈佛大学近期分析了 655 家软件企业、24 万名开发者的研发数据：用上 AI 编程工具之后，写代码的速度确实快了 73.7%，但最终合并进主干的需求单只增加了 13.7%。编码省下来的时间，很大一部分都花在了后续的人工审查和返工验证上。

![AI 编程三种常见糊弄 vs 外置验收防线](https://feisky.xyz/images/2026-11-30-agent-e2e-verification-three-cheats-vs-gates.png)

为了解决这个问题，很多人的第一反应是在项目的 `AGENTS.md` 或 `CLAUDE.md` 里加上几条限制，比如要求不能修改已有测试、不能用假 mock、不能调高 timeout。

但在长任务里，光靠提示词约束并不稳定。想保证 Agent 交付的代码质量，关键是把验证放到真实运行环境里，同时在代码提交通道上用脚本锁住测试规则。

## 把验证步骤写成通用的端到端 Skill

防止假 mock 最直接的办法，就是不让验证停留在内存里的模拟对象上，要求 Agent 把修改后的应用实际启动起来，完整跑一遍用户操作流程。

我在开发 Agent Runtime 项目（比如刚开源的[《CetiRun 正式开源：面向多用户常驻 AI Agent 的 Kubernetes 运行时》](https://mp.weixin.qq.com/s/B8Dmwsx8s1ul0ZbE7v5gUQ)）时，每次做完新功能都会让 Agent 按顺序执行一套完整步骤：构建，部署，检查集群里的工作负载和配置是否就绪，模拟工作负载，调用后端 API 校验返回结果，最后配合浏览器工具打开页面走完交互流程，同时盯着前端控制台和后端日志看看有没有报错。

![e2e-verify Skill 五步真实环境闭环](https://feisky.xyz/images/2026-11-30-agent-e2e-verification-e2e-verify-loop.png)

现在主流的 AI 编程工具都已经支持开放的 Agent Skills 目录规范（比如放在仓库的 `.agents/skills/` 或 `.claude/skills/` 下）。你不需要每次在对话框里重复交代这些步骤，直接存成一份 `e2e-verify/SKILL.md` 即可，复杂的项目还可以在开始编码前让 Agent 先和你确认好当前模块的检查项：

```markdown
---
name: e2e-verify
description: 提交代码前必跑的真实环境端到端验收，不使用 mock 替代真实服务调用
---

# 端到端功能验收步骤

每次完成功能开发或修复问题后，按顺序执行以下五步。任一步骤失败都必须回到业务代码排查原因：

1. 启动或更新测试环境
   - 本地服务执行 `make dev-up`，容器集群环境执行测试命名空间部署命令
   - 确认服务端口正常监听，不以仅编译通过或仅通过单元测试代替

2. 检查运行状态与配置
   - 集群环境运行 `kubectl get pods -n app-e2e` 与 `kubectl get events -n app-e2e`
   - 确认工作负载就绪，没有重启崩溃、挂载失败或配置缺失

3. 调用真实后端接口校验
   - 向本次改动涉及的 HTTP 或 gRPC 接口发送真实请求
   - 检查返回状态码、关键字段以及数据库或存储层的实际写入结果

4. 执行浏览器页面交互（涉及前端或全栈改动时执行）
   - 通过浏览器 MCP 或 Playwright 打开本地或测试环境页面
   - 按用户实际操作路径完成点击、提交和页面跳转，保留关键状态截图

5. 检查前后端错误日志
   - 查看浏览器控制台是否存在未捕获异常或失败请求
   - 查看后端进程或容器最近 100 行日志是否存在 panic、ERROR 或超时记录

## 注意事项
- 禁止通过增大 timeout、添加固定 sleep、标记 skip 或修改已有测试断言来绕过报错
- 同一个检查项连续修复 3 次仍未通过时，停止继续修改，汇总报错日志和已尝试方案交由人工确认
```

实际维护这份验证文件时，有两个细节比较关键。

一个是单次运行时间最好控制在两三分钟以内。如果跑一轮冒烟测试要等十几分钟，Agent 在开发过程中就不会频繁执行，往往攒很多改动到最后才跑一次，失败了也很难定位是哪一步改坏的。把启动和核心路径检查做得足够轻量，完整回归测试留给远端 CI 会顺手得多。

另一个是一定要同时检查前后端日志，不能只看接口返回 `200` 或页面能打开。有些改动表面上页面渲染出来了，后端日志里其实已经在持续打印空指针异常或连接超时，把日志检查加进最后一步能提前拦下很多隐蔽问题。

## 用门控脚本禁止乱改测试和超时配置

配好端到端验证步骤之后，还需要考虑另一种情况：如果 Agent 修了两轮还没修好，在第三次尝试时顺手改了老测试里的断言，或者把配置文件里的 `timeout: 5000` 改成了 `60000` 怎么办？

这类约束放在代码之外的门控脚本里执行最可靠。

做法很简单，在仓库里放一个独立的检查脚本 `scripts/guard-test-tampering.sh`，直接用 `git diff` 对比当前工作区和基础分支，重点检查三件事：是否修改了规则与 CI 目录、是否删减了已有测试断言或新增了 `skip` 跳过标记、是否把超时和等待时间调大到了不合理的数值。

一个简化的脚本内容如下：

```bash
#!/usr/bin/env bash
set -euo pipefail

BASE_REF="${E2E_BASE_REF:-HEAD}"
STATE_FILE="/tmp/ai-guard-strikes-$(pwd | shasum | cut -c1-8)"
STRIKES=$(cat "$STATE_FILE" 2>/dev/null || echo 0)

# 1. 禁止业务代码提交同时修改门控脚本、Agent 规则或 CI 配置
if git diff "$BASE_REF" --name-only | grep -qE '^(\.agents/|\.claude/|\.github/workflows/|scripts/guard-test-tampering\.sh)'; then
  echo "[门控拦截] 检测到修改了验收规则或 CI 配置目录。业务改动请勿修改检查规则，请先还原相关文件。" >&2
  exit 2
fi

# 2. 检查已有测试文件是否新增 skip、调大 timeout 或删减断言
TEST_DIFF=$(git diff "$BASE_REF" -- 'tests/**' '*_test.go' '*.spec.ts' '*.test.ts' || true)
if [ -n "$TEST_DIFF" ]; then
  if echo "$TEST_DIFF" | grep -qE '^\+.*\b(skip|xit|xdescribe|pytest\.mark\.skip|t\.Skip)\b'; then
    echo "[门控拦截] 检测到测试中新增了 skip 跳过标记，请修复业务问题而不是跳过测试。" >&2
    exit 2
  fi
  if echo "$TEST_DIFF" | grep -qiE '^\+.*(timeout|sleep)\s*[:=(]\s*[0-9]{5,}'; then
    echo "[门控拦截] 检测到将 timeout 或 sleep 调大到 10 秒以上，请排查阻塞原因，不要通过拉长超时掩盖问题。" >&2
    exit 2
  fi
  REMOVED_ASSERTS=$(echo "$TEST_DIFF" | grep -cE '^-[^-].*\b(assert|expect|require\.Equal|t\.Fatal)\b' || true)
  ADDED_ASSERTS=$(echo "$TEST_DIFF" | grep -cE '^\+[^+].*\b(assert|expect|require\.Equal|t\.Fatal)\b' || true)
  if [ "$REMOVED_ASSERTS" -gt "$ADDED_ASSERTS" ]; then
    STRIKES=$((STRIKES + 1))
    echo "$STRIKES" > "$STATE_FILE"
    if [ "$STRIKES" -ge 3 ]; then
      rm -f "$STATE_FILE"
      echo "[门控熔断] 已连续 3 次尝试删减已有测试断言，请停止自动修改并说明哪些旧测试与新需求冲突。" >&2
      exit 2
    fi
    echo "[门控拦截] 已有测试断言数量减少（删 $REMOVED_ASSERTS 处 / 增 $ADDED_ASSERTS 处）。如确需调整旧测试，请交由人工确认。" >&2
    exit 2
  fi
fi

rm -f "$STATE_FILE"
exit 0
```

![测试防篡改门控与自动熔断流程](https://feisky.xyz/images/2026-11-30-agent-e2e-verification-hook-exit2-flow.png)

这份脚本有三种接入方式，覆盖所有主流编程工具：

- 通用 Git 钩子接入：直接挂进项目的 `.git/hooks/pre-commit` 或 `pre-push`（用 Husky、lefthook 管理也可以），不管是 Codex、Cursor 还是 Copilot 发起提交都会统一经过检查；
- 编程 Agent 原生 Hook 接入：如果你用支持生命周期钩子的命令行工具（比如 Claude Code 的 `PreToolUse`），把脚本配进钩子即可。注意脚本里特意返回了退出码 `2` 而不是 `1`，因为在普通 Git 钩子里两者都是非零失败，而在 Claude Code 钩子里只有返回 `2` 才会强制阻断操作并把 `stderr` 报错传回给模型；
- 远端 CI 兜底：在 GitHub Actions 等流水线里用默认主干分支上的脚本再跑一次检查，防止 Agent 在本地提交时加 `--no-verify` 跳过本地 Git 钩子。

当然，实际开发中确实会遇到需求变更、旧测试断言本来就需要修改的情况。所以脚本里加了一个简单的计数器：连续 3 次被拦下后，直接提示 Agent 停下来把冲突点列给开发者决定，避免它在原地无限重试消耗 Token。

## 私有测试集与线上流量回放

对于日常大部分功能开发，把端到端验证 Skill 和 diff 门控脚本配好就已经够用了。不过在下面两类场景里，还需要在仓库外部再加一层验证。

第一类是多 Agent 大规模无人值守提交代码的场景。前几天 Hugging Face 团队公开了一次实验数据，他们让 1,000 个 Agent 在九天里往同一个仓库合并了 8,500 多个 PR。实验对比了几种协作模式，效果最好的一条规则是：Agent 开发时正常跑仓库内的公开测试，但每个 PR 合并前必须在另一套对所有 Agent 保密、不可读取的外部评测集上得分超过主干分支。

即便如此，跑到第 2,000 个提交时，还是有一处带 `import` 错误的代码混过了常规检查，最后正是因为保密测试集分数下降才被及时拦截回滚。当自动提交规模变大以后，公开可见的测试很容易被模型针对性绕过，保留一小套 Agent 读不到的黑盒冒烟用例会稳妥很多。

第二类是大规模重构或跨语言迁移。前面提到的 Anthropic 把核心接口从 Python 迁到 Rust 时，老系统线上的真实行为本身就是最准确的对照标准。他们在切流量之前没有继续补充大量单元测试，而是把线上请求的输入和老系统的输出录制成回放样本，对比新旧两边响应分块的字节长度与哈希值。这样既不用把用户敏感内容暴露给编码环境，又通过逐段比对把一致率从 25% 一路提升到了 99.6%。

![仓库外高阶验证：保密测试集与线上流量回放](https://feisky.xyz/images/2026-11-30-agent-e2e-verification-holdout-and-shadow-replay.png)

另外，当某条核心业务路径的端到端验证步骤已经固定下来之后，也没必要每次都消耗模型 Token 去驱动浏览器点页面。让 Agent 把跑通的操作步骤直接导出成普通的 Playwright 或接口回归脚本，平时作为常规程序零 Token 成本反复运行，等脚本报错或界面改版时再让 Agent 介入更新就可以了。

## 写在最后

下面把这四层验证方式各自解决的问题和配置位置整理成一张简表，方便你对照自己的项目按需选用：

| 验证层级 | 主要解决的问题 | 落地位置与关键做法 |
| --- | --- | --- |
| 真实环境端到端 Skill | 防止假 mock、只测局部逻辑导致功能不可用 | `skills/e2e-verify/SKILL.md`，跑通部署、真实接口、页面交互与前后端日志检查 |
| 代码改动 diff 门控 | 防止删减断言、添加 `skip` 或调高 `timeout` | `guard-test-tampering.sh`，接入 Git 钩子或 Agent Hook，连续失败 3 次交回人工 |
| 主干分支规则隔离 | 防止本地 `--no-verify` 绕过或顺手改松检查标准 | 远端 CI 固定从默认主干分支读取门控脚本与审查配置 |
| 私有测试集与流量回放 | 防止高频自动提交过拟合及大规模重构行为偏差 | 仓库外只读冒烟测试集，或新旧服务线上流量录制差分比对 |

你在用 AI 写代码的时候，碰到过哪些让你印象深刻的测试翻车或 AI 糊弄人的现象？欢迎在评论区跟我交流。

相关链接：

- Anthropic 博客 Migrating the Messages API from Python to Rust：<https://www.anthropic.com/research/migrating-api-to-rust>
- Hugging Face 千智能体协作实验报告：<https://huggingface.co/spaces/HuggingFaceSwarms/scaling-swarms>
- 哈佛大学 655 家企业 AI 编码与审查瓶颈研究：<https://fion.ac/jellyfish.pdf>

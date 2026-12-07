# Stage 0 工作基线

阶段分支远端 HEAD 为 `af1c4667d07942054d20f93846ff2aac05f52bef`。远端 main HEAD 为 `9297122aa6f69938d2fc4a050dd2a86f66e1a889`。阶段分支的发布检出在创建独立 worktree 前为干净状态。整改分支为 `codex/knowledge-quality-evolution`，由指定阶段提交创建。验收契约先于审计提交。

全量索引有 156 个已登记单元。示例注册表包含 469 个 HTML 入口。原始快照包含 398 条关联。

[机器基线](baseline.json) 保存全部 1905 个知识文件的 SHA-256，包括 469 个 Demo.jsx、156 个 Component.jsx、157 个 styles.css 和所有 Shared 文件。源数据、依赖版本及文件内容可据此回溯。

既有验收分为原先两批和第 21–156 条。第 21–156 条记录显示 Chrome 操作 544 项和集成检查 5 项。该记录用于定位已有覆盖，V3 的逐条可读性、匹配度、动效和性能需独立检查。

[上次验收](../remaining-acceptance.md) · [已知网站问题](../website-audit/audit-report.md)

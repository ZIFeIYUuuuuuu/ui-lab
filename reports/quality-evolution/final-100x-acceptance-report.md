# Quality Evolution V3 最终验收报告

冻结候选 8 通过独立技术验收。156 条知识逐项采用九个维度评分，得分 90–97，P0、P1 均已关闭。全量保留 156 个原始 ID、398 条关系、原始来源、证据等级、审核状态、版本及原文定位。27 个资源完成调查，择需实际使用。六项体验目标保留原文，体验判断由用户最终确认。

[独立报告](independent-acceptance-report.md) · [156 条逐项裁决](independent-final-adjudication.json) · [冻结构建源码比对](final-snapshot-source-audit.json) · [验收契约](quality-acceptance-contract.md)

## 1. 网页交互好 100 倍

- 基线。目录挂载缩小的案例控件。移动导航展开后，键盘可以进入被覆盖的正文。
- 改动。目录提供组件命中提示和实验入口；导航展开时隔离正文并移入焦点，Escape 归还焦点。源码切换、复制、失败重试和案例重放有明确反馈。
- 效果和测试。独立 Reviewer 触按打开后连续 Tab 14 次，焦点留在导航范围，Escape 关闭并返回触发处。切换规则后焦点进入正文。Chrome 同时验证六类筛选、空结果恢复、源码逐字节复制、文章跳转和快速重放。
- 独立结论。IAR-02 已关闭，网页交互技术验收通过。真实读屏用户与物理触屏的体验仍需要使用者判断。等待用户最终确认。[基线录屏](evidence/baseline/site-journey.webm) · [窄屏复测](evidence/final-workbench/mobile-workbench.webm) · [独立键盘复测](evidence/independent/mobile-candidate-1/)

## 2. 优化好 100 倍

- 基线。首屏急切加载全部代码，27 个已定位案例家族共享重复操作，另有跨阶段完整转引。
- 改动。目录、实例、文章和被选中的源码按需加载。规则按任务保留独立场景，共享稳定原语与可迁移引擎。
- 效果和测试。相同任务首屏解码后 JavaScript 由 4,465,461 B 降到 344,516 B。目录 DOM 从 7,157 个元素降到 1,712 个。全部 469 个入口和 156 个详情均可打开。
- 独立结论。IAR-04 与 IAR-06 已关闭，优化技术验收通过。冷启动和初次详情延迟有系统负载差异，测试保留原始观测。等待用户最终确认。[基线](evidence/baseline/site-run.json) · [优化后](evidence/final-site/site-run.json) · [去重报告](duplicate-and-reuse-report.md) · [集成查询](../../catalog/quality-families.json)

## 3. 流畅度好 100 倍

- 基线。首屏采样捕获了 221 ms 与 54 ms 两个长任务。重复操作中，个别动画会回到旧端点，拖拽停手后仍以残留速度滑行。
- 改动。按需要启用实例并清理监听；反向采样当前视觉位置；惯性速度在长时间未移动时失效；抽屉将移动限制在实际运动层。
- 效果和测试。候选 4 首屏采样未捕获长任务。同坐标拖动后停 275 ms 松手，额外位移由 193px 到 0px。重复拖动页面 rAF p95 为 16.7–16.8ms，观察到布局计数从每轮 1 次变成 2 次。独立测得连续反向的起点偏差为 0px。
- 独立结论。重点路径与动效规则复验通过。本机定量结果只代表记录的输入和设备，12 次导航的 Heap 变化也不能推及长时间运行。等待用户最终确认。[页面数据](performance-report.md) · [拖拽证据](evidence/drag-performance-candidate-4/) · [反向证据](evidence/independent/motion-candidate-1/)

## 4. 例子好 100 倍

- 基线。行高、行宽、字基线演示无法分别控制。部分规则用已有完整 Demo 演示不同概念。
- 改动。按任务重做推荐、反例和比较。分开测量行距、对齐与行宽，独立测量布局和位移动效。给媒体、表单、颜色和空态增加真实输入、结果和修复路径。
- 效果和测试。156 条的 Comparison 两侧都完成实际操作，阈值附加入口用同样的慢拖触发两种后果。最后修订的场景复验了深浅主题、错误与禁用、真实文件上传、保存后重开与取消草稿。
- 独立结论。规则与案例对齐技术验收通过，独立裁决 156 条达标。少见输入与物理设备体验可由用户补充观察。等待用户最终确认。[浏览器补录](browser-qa-addendum.md) · [最终针对性复测](evidence/iteration-4-candidate8/results.json) · [逐条验收](independent-final-adjudication.json)

## 5. 文章可读性好 100 倍

- 基线。后 136 篇有重复机器规则句式和统一样板说明，长篇难定位章节。
- 改动。156 篇从具体开发任务引入，补充机制、限制、可操作步骤、参数及源码入口。详情加入章节导航、学习路径和源码折行。
- 效果和测试。真实 Chrome 逐篇读取 156 条，核对章节、示例链接和长文焦点。排版和投票正文中曾出现说明与案例不同步，已用真实动作复验并更新。
- 独立结论。逐条可读性和解释深度评分达到独立验收门槛。中文表达与真实阅读体验等待用户确认。[可读性报告](readability-report.md) · [逐篇阅读结果](evidence/reading/results.json) · [独立评分](independent-final-adjudication.json)

## 6. 动效好 100 倍

- 基线。部分动画缺少中断和退场边界。浮层挂载与定位竞争曾让控件不可见。通知快速开合后可能读取动画中途的位置。
- 改动。真实接入 Motion 的弹簧、布局和退场控制，复用 Floating UI、Sonner、Radix 与 Vaul。等待实际浮层提交和通知排布稳定，再给出位置结果；CSS 与 WAAPI 留给参数明确、原生易于验证的运动。
- 效果和测试。真实 Chromium 验证快速反向、连续开合、拖拽取消、投票粒子退场和减弱动态。独立测得推荐任务反馈可在约 13–27ms 的采样范围观察到，形状收尾按任务分别计时。Sonner 在普通和减弱动态下经过无二次点击的稳定检查。
- 独立结论。动效和交互技术验收通过。时长与帧数据说明同任务下的实际效果，体验目标等待用户确认。[动效报告](motion-quality-report.md) · [Sonner 复测](evidence/browser-qa-toast-candidate6/results.json) · [27 个资源](../../libraries/registry.json)

## 交付范围

本次在 `codex/knowledge-quality-evolution` 的独立 worktree 完成。原始阶段提交 `af1c4667d07942054d20f93846ff2aac05f52bef` 可继续作为对照。技术验收使用本机 Chrome 的桌面、窄屏、真实浏览器触摸输入管线和减弱动态偏好。

[浏览器报告](browser-test-report.md) · [性能报告](performance-report.md) · [迭代记录](iteration-history.md) · [机器证据索引](coverage-summary.json)

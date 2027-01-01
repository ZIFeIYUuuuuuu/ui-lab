# UI Lab Design Constitution V2 — 详细规范索引

本目录将项目级设计宪章拆成可检索、可维护的领域规范。总原则和优先级以 [DESIGN_CONSTITUTION.md](../DESIGN_CONSTITUTION.md) 为准。

## 八大领域

| 文件 | 领域 | 主要问题 |
|---|---|---|
| [01-visual-design.md](./01-visual-design.md) | 视觉设计 | 界面如何组织和呈现？ |
| [02-interaction-design.md](./02-interaction-design.md) | 交互设计 | 用户如何操作，元素如何协作？ |
| [03-motion-design.md](./03-motion-design.md) | 动效设计 | 元素如何运动才自然、及时、可控？ |
| [04-information-architecture.md](./04-information-architecture.md) | 信息架构 | 用户如何理解、找到并完成任务？ |
| [05-accessibility.md](./05-accessibility.md) | 无障碍与包容性 | 不同能力和输入方式的用户能否使用？ |
| [06-responsive-design.md](./06-responsive-design.md) | 响应式与自适应 | 不同空间和输入环境如何保持体验？ |
| [07-ux-states-feedback.md](./07-ux-states-feedback.md) | 状态与反馈 | 正常、加载、失败和恢复状态如何表达？ |
| [08-design-systems-engineering.md](./08-design-systems-engineering.md) | 设计系统与工程质量 | 设计能否稳定复用、扩展和维护？ |

## 跨领域规范

- [09-anti-patterns.md](./09-anti-patterns.md)：常见设计反模式、识别信号、风险和替代方案。
- [10-evaluation-and-evidence.md](./10-evaluation-and-evidence.md)：硬性门槛、评分、A/B、浏览器证据和人工审核。
- [11-source-register.md](./11-source-register.md)：来源类型、权威级别、官方链接、当前审阅状态和归因要求。
- [12-component-selection-and-enhancement.md](./12-component-selection-and-enhancement.md)：Foundation、Enhancement、Composite 的选择与组合规则。

## Agent Skills

- [ui-lab-interaction-design](../../.agents/skills/ui-lab-interaction-design/SKILL.md)：按宪章设计、实现和验证交互。
- [ui-lab-design-review](../../.agents/skills/ui-lab-design-review/SKILL.md)：只读源码与结构审查。
- [ui-lab-art-direction](../../.agents/skills/ui-lab-art-direction/SKILL.md)：实现前制定视觉艺术指导。
- [ui-lab-visual-critic](../../.agents/skills/ui-lab-visual-critic/SKILL.md)：独立、只读、基于真实浏览器的视觉评审。
- [ui-lab-design-loop](../../.agents/skills/ui-lab-design-loop/SKILL.md)：编排生成、独立评审、定向修改和复验。

## 使用规则

1. 开始设计任务时先读总宪章。
2. 新页面或大幅视觉改版，先调用 Art Direction。
3. 页面渲染后调用 Visual Critic；不能以代码自评代替。
4. 需要多轮生成、审查和修正时调用 Design Loop。
5. 根据任务读取相关领域文件，不要求每个简单任务加载所有细节。
6. 涉及增强时必须读取交互、动效、无障碍、响应式和组件匹配规则。
7. 涉及页面结构时必须读取视觉设计和信息架构规则。
8. 涉及表单、异步操作或错误处理时必须读取状态与反馈规则。
9. 重要决策使用 [DESIGN_DECISION_RECORD.md](../DESIGN_DECISION_RECORD.md) 记录。
10. 外部来源未完成内容级审阅前，只能标记为参考来源，不得宣称已完整采集或形成逐条知识索引。

## 规范与知识库的关系

本目录是项目规范，不替代原始来源和 Knowledge Search。来源证据、编辑笔记、UI Lab 推导和 AI 实验必须分别标记。规范给出决策规则，知识库提供可追溯依据，Recipe 提供可实现行为契约，浏览器证据证明指定行为确实运行。

# Interaction Recipe Engine

配方把作者及原文定位、设计原则、交互模式、站内 React 实现、Chromium 证据和质量评价放在同一个结果里。现有设计知识配方继续通过 get_design_recipe 查询。

**设计决策的上位规范：** [UI Lab Design Constitution](./DESIGN_CONSTITUTION.md)。所有 Recipe 的设计目标、适用边界、动效机制、无障碍要求、来源归因和浏览器证据必须符合该宪章。

## 入口

| MCP 工具 | 输入 | 结果 |
| --- | --- | --- |
| search_design_knowledge | 任务、来源或知识类型 | 原文证据、UI Lab 推导及可用的交互配方 ID |
| search_interaction_recipes | 可选关键词、组件类型与条数 | 匹配的交互配方、实现入口、状态与来源位置 |
| get_interaction_recipe | 完整配方 ID | 状态机、动效规格、键盘、触控、减少动态效果、React 实现、设计证据及验收记录 |

例如，在已连接 UI Lab MCP 的 Codex 中查询 search_interaction_recipes，关键词填写“越界”，再打开返回的 interaction-recipe/elastic-limit。同时查阅附带的范围提示模式与转盘回弹原则，区分作者实践和站内滑块实现。点击结果中的本地预览路径或打开对应组件详情验证。

## 配方规格

每份配方描述任务和触发事件、初态、可执行状态转换、视觉和空间关系、动效类型与参数、进入、退出及中断策略。键盘、触屏、减少动态效果、辅助技术、适用与不适用场景、取舍、验收和限制均为独立字段。

配方还必须声明兼容的组件角色、所需能力、事件、状态、Slots、冲突项、实现策略、依赖和来源授权信息。共享状态只用于真正属于同一互斥交互组的瞬时状态；不能覆盖独立业务状态或嵌套操作。

状态机通过 nextRecipeState(recipe, state, event) 解析当前状态与事件。未定义事件保持当前状态。重复的状态与事件组合、不可达分支会被拒绝。React 示例通过自己的运行时更新状态，配方描述可迁移的行为契约。durationMs、easing 与 spring 中的 null 表示该参数不适用或实现使用默认值，具体含义由 motion 类型和描述确定。

源知识已被拒绝或章节证据失效时，关联配方退出查询。运行时从当前快照展开设计原则、交互模式及证据。实施与验证状态分开记录。BROWSER_VERIFIED 对应指定 Chromium 用例实际检查的行为，配方其余适配与限制仍能读取。DRAFT 可供设计研究，等待实现及复验。

## 十份已验证示例

| 配方 | 实现 | 行为证据 |
| --- | --- | --- |
| Pointer Spotlight | Magic Card | 指针驱动渐变和减少动态下的按键替代 |
| Path Beam | Border Beam | 轨迹变化、两帧差异与悬停暂停 |
| Proximity Dock | Dock | 邻近放大、复位、键盘及 375 px 触控 |
| Looping Rail | Marquee | 轨道真实位移、暂停和反向 |
| Number Settle | Number Ticker | 数值到达稳定终值、重播和减少动态 |
| Card-to-Dialog | Morphing Dialog | 几何中间态、开合、键盘及焦点返回 |
| Staggered Entrance | Animated Group | 错峰入场、重播与静态终态 |
| Word Focus | Blur Text | 文字对焦、键盘重播和静态可读性 |
| Elastic Limit | Elastic Slider | 越界到达有效值上限、回弹、方向键与触控 |
| Glyph Resolution | Decrypted Text | 字形真实变化、标题宽度稳定、重播与减少动态 |

Shared HoverFill 已从研发配方关联到第一个原创实验。A/B 对照验证了同一背景节点、快速反向、离组规则、持续选择、键盘和触控。

## 设计来源与实现边界

- [Design Knowledge Map](./DESIGN_KNOWLEDGE_MAP.md) 记录设计垂点、Emil Kowalski 和《Refactoring UI》的来源范围、证据及应用边界。
- [UI Lab Design Constitution](./DESIGN_CONSTITUTION.md) 规定如何从用户目标、Foundation 选择、视觉审查、交互关系和运动机制形成设计决策。
- 原创研发 Skill 位于 [ui-lab-interaction-design](../.agents/skills/ui-lab-interaction-design/SKILL.md)。外部公开 Demo 研究使用既有 frontend-recreation。

所有知识和配方必须区分作者明确观点、UI Lab 推导与 AI 实验。不得把代码能运行等同于设计优秀，也不得把复刻 Skill 当作规避第三方许可的工具。

# 12 · Component Selection & Enhancement — 组件选择与增强规范

本规范将 Foundation Library、Advanced Component Library 和 Enhancement Recipe Library 连接起来，指导 AI 在真实项目中选择、组合和增强组件。

## 1. 三类资产

### Foundation Component
用于完成基础功能和成熟交互。示例：Button、Input、Dialog、Tabs、Table、Calendar、Combobox。

### Enhancement Recipe
用于增强已有组件的一项或一组交互能力。示例：Magnetic、Spotlight、Shared HoverFill、Spring Press、Stagger、Morphing。

### Composite Component
具有独立结构、业务状态和完整交互的高级作品。示例：Circular Gallery、Flowing Menu、Dock、复杂图片浏览器。

不要强行把 Composite 拆成 Recipe；不要把每个微交互都包装成一个完整 Composite。

## 2. 选择顺序

1. 先检查用户项目现有实现。
2. 再检索 Foundation Registry。
3. 判断组件语义、API、依赖、维护状态和许可。
4. 只有当用户需求或设计问题确实需要时，才检索 Enhancement Recipes。
5. 如果需求本身是完整高级交互，再检索 Composite Components。
6. 比较候选，记录选择和淘汰原因。
7. 没有合适方案时允许保留现状或提出原创方案。

## 3. 语义匹配

组件名称不足以决定兼容性。Semantic Mapper 应识别：

- 业务角色：Product Card、Metric Card、Profile Card、Navigation Card 等。
- 交互区域：整个容器、图片、主按钮、收藏按钮、菜单等。
- 事件：Click、Hover、Focus、Pointer、Drag、Keyboard 等。
- 状态：Selected、Expanded、Loading、Disabled、Pending 等。
- 能力：可聚焦、可拖动、可选择、可展开、可排序等。
- 约束：嵌套交互、定位要求、容器边界、数据密度、移动端行为等。

输出必须区分 CODE_FACT、INFERRED 和 UNKNOWN。

推断应带置信度和依据。未知且影响安全修改的事实必须澄清或先做只读实验。

## 4. Enhancement Recipe 匹配契约

每份 Recipe 必须声明：

- compatibleRoles
- requiredCapabilities
- optionalCapabilities
- requiredEvents
- requiredStates
- requiredSlots
- conflictsWith
- implementationStrategy
- dependencies
- accessibilityRequirements
- responsiveRules
- reducedMotionRules
- performanceBudget
- appliesWhen
- avoidWhen
- tradeoffs
- sourceEvidence
- implementationEvidence

匹配分为：

1. **Hard compatibility**：角色、能力、事件、状态、Slots、许可和依赖是否满足。
2. **Contextual suitability**：业务任务、频率、布局、输入设备、视觉风格和用户约束是否适合。
3. **Design ranking**：通过硬门槛后再按宪章评分排序。

随机抽卡只能在硬兼容过滤之后执行。

## 5. 典型匹配示例

| 基础组件角色 | 候选增强 | 需要检查 |
|---|---|---|
| Button | Magnetic、Spring Press、HoverFill | 点击精度、键盘、触屏、位移幅度 |
| Product Card | Spotlight、Tilt、Hover Reveal | 卡片内嵌套购买/收藏操作 |
| Metric Card | Number Settle、轻量 Reveal | 数据真实性、读数稳定、Reduced Motion |
| Tabs | Shared HoverFill、Sliding Indicator | 单选语义、键盘方向键、焦点 |
| Dialog | Morphing、Shared Element | 焦点管理、来源/目标、关闭回退 |
| Drawer | Momentum、Snap Points | 滚动冲突、速度阈值、键盘替代 |
| Navigation | Persistent Popover、Shared Indicator | 导航层级、触屏和 Escape |
| List | Stagger、Elastic Reflow | 项目身份、重排、减少动态 |
| Gallery | Drag Inertia、3D Transition | 替代控制、触屏、性能 |

这些是候选映射，不代表无条件兼容。

## 6. 页面级增强规划

页面级 Planner 不应把同一种动效铺到所有组件。它需要：

- 识别主要任务和视觉焦点。
- 选择值得增强的区域。
- 保留需要静态和稳定的区域。
- 识别同组组件的交互关系。
- 避免多个效果争夺同一属性或事件。
- 控制动效密度、性能和可访问性。
- 保持整个页面的视觉与交互语言一致。

## 7. 应用边界

预览变体应使用真实组件结构、真实 Props 和真实业务数据。变体只改变明确的设计因素，不能把静态截图或独立假 Demo 冒充用户项目预览。

应用到真实项目之前，必须生成最小化补丁、展示 Git Diff、说明依赖和业务风险，并经过用户确认。必须保留原始版本和回滚路径。

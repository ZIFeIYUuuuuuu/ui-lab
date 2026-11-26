# UI Lab Design Constitution V2
## 设计决策宪章

**规范级别：** 项目级规范（Normative）  
**版本：** 2.0  
**适用范围：** Foundation Library、Advanced Component Library、Enhancement Recipes、Composite Components、Project Analyzer、Semantic Component Mapper、Enhancement Matcher、Enhancement Planner、Variant Generator、Preview Engine、Patch Executor，以及所有由 Codex / Local Agent 参与的设计与实现工作。

本宪章规定 UI Lab 如何从用户目标出发，选择组件、组织信息、判断视觉问题、设计交互、选择动效、处理无障碍与响应式要求，并通过证据验证最终实现。本宪章不是一种固定视觉风格，不要求所有页面添加动画，也不把任何单一作者、设计体系或模型输出当作绝对答案。

## 1. 产品立场与资产模型

UI Lab 的目标是让 AI 在真实前端项目中做出有依据、可解释、可验证、可撤销的设计决策。

产品资产分为三类：

1. **Foundation Components（基础组件）**：可靠完成常规功能，例如 Button、Input、Dialog、Table、Navigation、Calendar、Combobox。优先复用成熟、兼容、维护良好的实现。
2. **Enhancement Recipes（增强配方）**：可附加到合适基础组件上的交互能力，例如 Magnetic、Spotlight、Shared HoverFill、Spring Press、Stagger、Morphing。每份配方必须声明兼容条件、冲突、适用边界和实现策略。
3. **Composite Components（高级组合组件）**：拥有完整结构、状态和交互的复杂组件，例如 Circular Gallery、Flowing Menu、Dock、高级图片浏览器。不得为了复用而强行拆成单一动效。

核心原则：

- 先满足用户任务，再改善表现。
- 有成熟、兼容、维护良好的基础方案时优先复用。
- 高级效果必须服务于信息、状态、空间关系、操作反馈或明确的情绪表达。
- 静态方案可以是最佳方案。
- 不以组件数量、动画数量或视觉复杂度代表设计质量。
- 不为了使用某个 Registry 项目而改变用户合理的业务结构。
- 用户的业务正确性、数据安全、隐私、许可和可访问性约束不能被视觉偏好覆盖。

## 2. 八大设计领域

八个领域共同参与设计决策，不是八套互不相关的打分表。

| 领域 | 核心问题 | 主要依据 |
|---|---|---|
| 01 视觉设计 | 界面如何组织和呈现？ | Refactoring UI、Apple HIG |
| 02 交互设计 | 用户如何操作，元素如何协作？ | 设计垂点、NN/g、Apple HIG |
| 03 动效设计 | 元素如何运动才自然、及时、可控？ | Emil Kowalski、设计垂点、Apple HIG |
| 04 信息架构 | 用户如何理解、找到并完成任务？ | NN/g、Apple HIG |
| 05 无障碍与包容性设计 | 不同能力和输入方式的用户能否使用？ | WCAG 2.2、Apple HIG、React Aria 参考实践 |
| 06 响应式与自适应设计 | 不同空间和输入环境下如何保持体验？ | Apple HIG、响应式工程实践 |
| 07 UX 状态与反馈 | 正常、加载、失败和恢复状态如何表达？ | NN/g、GOV.UK、Apple HIG |
| 08 设计系统与工程质量 | 设计能否稳定复用、扩展和维护？ | web.dev、设计系统工程实践 |

各领域的详细规范见 [design-constitution/](./design-constitution/README.md)。

## 3. 三个核心知识来源的职责与边界

### 3.1 Refactoring UI：视觉结构与界面表达
回答：界面应该如何组织和呈现？

重点用于视觉层级、间距、尺寸、字体、颜色、深度、重叠、内容密度和空白状态。它是视觉设计依据，不应被引用为它没有明确讨论的动画参数或动效规则。

来源和页码以项目已审核的原始 PDF 证据为准，见 [REFACTORING_UI_BOOK.md](./REFACTORING_UI_BOOK.md)。

### 3.2 设计垂点：交互关系与功能性动效
回答：元素之间应该如何响应、协作并保持连续？

重点研究 Functional Motion、Springen、共享 Hover 背景、共享指示器、共享 Tooltip、连续切换、惯性、范围提示、增删和空间连续性。

共享状态只适用于真正属于同一交互组的瞬时状态。不得为了视觉连续而合并独立选择、独立业务状态或嵌套操作。

来源目录：[设计垂点](https://wxad.design/abc/)；已采集文章及证据见 [DESIGN_KNOWLEDGE_MAP.md](./DESIGN_KNOWLEDGE_MAP.md)。

### 3.3 Emil Kowalski：运动品质与动效工程
回答：交互应该怎样运动，才能自然、及时、可控？

重点研究 Easing、Spring、Duration、Transform Origin、Stagger、Gesture、Animation Frequency、Interruptibility、Performance 和 Train Your Judgement。

Spring 不是默认答案。参数必须结合元素尺寸、运动距离、输入频率、设备和任务决定。

来源：[Emil Kowalski](https://emilkowal.ski/)；文章与证据见 [DESIGN_KNOWLEDGE_MAP.md](./DESIGN_KNOWLEDGE_MAP.md)。

## 4. 设计决策优先级

发生原则冲突时，按以下优先级处理：

1. 用户明确目标、业务正确性、数据安全、隐私和适用许可。
2. 基本可访问性和完成任务的能力。
3. 任务效率、信息清晰度和行为可预测性。
4. 信息架构、视觉层级、交互一致性和响应式体验。
5. 动效表现、视觉个性和情绪价值。
6. 实现成本、性能和长期维护的综合优化。

性能、可维护性和安全是贯穿所有层次的约束，不得留到最后才考虑。若高优先级要求与低优先级偏好冲突，必须保留高优先级要求，并记录取舍。

## 5. 统一设计决策流程

任何重要页面设计、组件选择或交互增强，必须按以下顺序执行：

1. **Understand the task**：理解业务任务、用户、使用频率、设备、成功结果和明确约束。
2. **Inspect the project**：读取真实组件结构、Props、Slots、Events、States、依赖、交互区域和业务行为；区分代码事实、模型推断和未知。
3. **Select foundation**：优先检查用户项目已有组件和依赖，再查询 Foundation Library。
4. **Assess information architecture**：检查任务路径、导航、分组、标签、认知负担和内容发现。
5. **Assess visual structure**：检查层级、间距、字体、颜色、深度、密度和空白状态。
6. **Assess interaction relationships**：检查触发、反馈、共享状态、连续性、手势、取消和恢复。
7. **Specify motion**：选择无动画、Transition、Keyframes、Spring、Gesture、Stagger 或 Shared Layout，并说明理由。
8. **Check accessibility and responsiveness**：检查键盘、焦点、辅助技术、触屏、窄屏、缩放和 Reduced Motion。
9. **Match and reject**：检索兼容 Recipe 与 Composite Components，检查能力、冲突、依赖、许可和不适用条件。
10. **Implement and verify**：先生成可预览方案，再以真实浏览器和业务回归验证；真实代码修改必须经过差异审查和用户授权。

简单任务可以简化用户可见报告，但不能跳过会影响正确性、安全、无障碍或兼容性的判断。

## 6. Foundation、Enhancement 与 Composite 的选择规则

- 基础功能优先选择 Foundation Component。
- 可独立复用、能附加到多个组件的行为优先建成 Enhancement Recipe。
- 有完整结构、复杂状态或专属业务语义的作品保留为 Composite Component。
- 不适合增强的组件保持原样。
- 不允许把一个高级组件名称当成兼容性证明。

Foundation Contract 应描述 componentRole、capabilities、events、states、slots、interactiveRegions、constraints、dependencies、accessibility 和 responsiveBehavior。

Enhancement Recipe 必须声明 compatibleRoles、requiredCapabilities、requiredEvents、requiredStates、requiredSlots、conflictsWith、implementationStrategy、dependencies、accessibilityRequirements、responsiveRules、reducedMotionRules、performanceBudget、appliesWhen、avoidWhen、tradeoffs、sourceEvidence 和 implementationEvidence。

扫描结果必须区分静态事实、AI 推断和未知信息，并提供证据或置信度。组件名称不能代替语义识别。

## 7. 硬性门槛与质量排序

候选方案进入推荐前必须通过硬性门槛：

- 业务语义匹配，不破坏原有业务行为。
- 技术栈、依赖和版本兼容。
- 许可证、版权声明和素材权限通过。
- 键盘、焦点、触屏和辅助技术方案明确。
- Reduced Motion 有合理退化。
- 响应式行为明确。
- 性能风险可接受。
- 没有未解决的阻断缺陷。

通过硬性门槛后，才使用以下权重对候选排序：

| 维度 | 权重 |
|---|---:|
| 业务与组件语义匹配 | 20 |
| 交互质量与可预测性 | 20 |
| 视觉协调性 | 15 |
| 动效自然程度 | 15 |
| 连续性与可中断性 | 10 |
| 实际使用价值 | 10 |
| 实现与维护成本 | 10 |
| **总计** | **100** |

评分用于候选排序，不得覆盖硬性门槛，也不能代替人工判断和浏览器证据。评分必须记录依据，不得仅凭名称、标签或 AI 自评自动晋级。

## 8. 来源归因与证据等级

所有设计知识、配方和实现必须标记来源性质：

- **AUTHOR_EXPLICIT**：作者或标准明确表达的内容，保留原文定位、章节、页码或规范条款。
- **UI_LAB_DERIVED**：UI Lab 综合多个来源或结合工程场景推导出的规则，记录推导链，不得冒充作者原话。
- **AI_EXPLORATION**：AI 或开发者提出的新方案，经过实验和审核前不得成为正式原则。

证据状态必须区分：

- SOURCE_LOCATED：已找到来源位置。
- SOURCE_REVIEWED：已实际审阅相关内容。
- IMPLEMENTED：已有实现。
- BROWSER_VERIFIED：指定浏览器用例实际验证。
- HUMAN_REVIEWED：人工完成设计评审。
- APPROVED：获得项目负责人批准。

不得将“来源已登记”说成“全文已研究”，不得将“代码可运行”说成“设计优秀”，不得将“自动化测试通过”说成“WCAG 完全合规”。

## 9. 设计评审与 A/B

A/B 必须比较有意义的设计决策，而不是仅改变颜色或无关参数。两侧尽量保持相同任务、内容、数据、业务功能和视口，交互状态独立。

记录差异、目的、适用场景、不适用场景、取舍、实际操作观察、测量数据、人工判断和未验证设备。

AI 不得单独给自己打分并宣布胜出。测量数据、浏览器行为证据和主观观感必须分开。

## 10. 设计反模式

必须识别并避免：

- Animation Overuse：动效过多，降低任务效率。
- Decorative Noise：装饰没有表达目的。
- Inconsistent Interaction：同类组件行为不一致。
- Hover-only Interaction：功能只能通过鼠标 Hover 使用。
- Hidden Affordance：用户无法发现可操作区域。
- Fake Feedback：动画显示成功但业务操作失败。
- Motion Conflict：多个动效互相干扰。
- Layout Instability：动效造成意外布局跳动。
- Visual Competition：所有元素争夺注意力。
- Dead-end Error：出错后没有恢复路径。
- Desktop-only Design：移动端只是缩小桌面布局。
- Over-engineering：简单功能被做成不必要的复杂交互。

反模式不是绝对禁令。每项应记录表现、影响、识别方式、替代方案和合理例外。

## 11. 运行时系统必须遵循本宪章

- Foundation Selector：遵循组件选择、信息架构和工程规范。
- Project Analyzer / Semantic Component Mapper：区分事实、推断和未知。
- Enhancement Matcher / Planner：遵循兼容性、硬性门槛和冲突规则。
- Interaction Recipe Engine：每份配方必须具备适用边界、来源归因和验证状态。
- ui-lab-interaction-design Skill：实现前读取本宪章和相关领域规范。
- frontend-recreation Skill：遵循来源、许可证、独立表达和素材权限边界。
- Variant Generator：遵循 A/B 规则，保留真实业务行为。
- Preview Engine：验证真实交互、响应式和无障碍行为。
- Patch Executor：最小化补丁、展示差异、用户确认、测试和回滚。

若代码、Skill 或旧文档与本宪章冲突，应记录冲突并提出修正，不得静默绕过。

## 12. 维护与变更

新增规范必须说明问题、来源、适用条件、反例、影响模块和验证方式。作者原文、UI Lab 推导和 AI 实验不得混存为同一类权威规则。

本宪章是项目级设计决策规范。详细领域规则见 [设计规范目录](./design-constitution/README.md)，重要决策记录模板见 [DESIGN_DECISION_RECORD.md](./DESIGN_DECISION_RECORD.md)。

**最终判断标准：AI 不只是知道有哪些组件，而是能够解释为什么选择它、为什么拒绝其他方案，并在真实项目中安全地实现和验证。**

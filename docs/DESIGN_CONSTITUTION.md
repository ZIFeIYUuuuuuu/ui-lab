# UI Lab Design Constitution
## 设计决策宪章

**状态：** 项目级规范  
**适用范围：** Foundation Library、Advanced Component Library、Interaction Recipe Library、Project Analyzer、Enhancement Matcher、Variant Generator、Preview、Patch Executor，以及所有由 Codex / Local Agent 参与的前端设计与实现工作。

本宪章规定 UI Lab 如何从用户目标出发，选择基础组件、判断视觉问题、识别交互机会、选择动效机制，并验证最终实现。它是设计决策规范，不是某一种视觉风格，也不是要求所有页面都添加动画。

---

## 1. 产品立场

UI Lab 的目标是让 AI 在真实前端项目中做出有依据、可解释、可验证的设计决策。

产品资产分为三类：

1. **Foundation Components（基础组件）**：可靠地完成常规功能，例如 Button、Input、Dialog、Table、Navigation、Calendar、Combobox。
2. **Enhancement Recipes（增强配方）**：可以附加到合适基础组件上的交互能力，例如 Magnetic、Spotlight、Shared HoverFill、Spring Press、Stagger、Morphing。
3. **Composite Components（高级组合组件）**：具有完整结构、状态和交互的复杂组件，例如 Circular Gallery、Flowing Menu、Dock、复杂数据可视化和高级图片浏览器。

不要强行把完整高级组件拆成单一动效；也不要把一个简单交互包装成必须独立引入的大型组件。

### 核心原则

- 先满足用户任务，再改善表现。
- 有成熟、兼容、维护良好的基础方案时，优先复用，不重复发明。
- 高级效果必须服务于信息、状态、空间关系、操作反馈或明确的情绪表达。
- 不是每个组件都需要动效；静态方案可以是最佳方案。
- 不以组件数量、动画数量或视觉复杂度代表设计质量。
- 不为了使用某个 Registry 项目而改变用户原本合理的业务结构。

---

## 2. 三个知识来源的职责与边界

UI Lab 使用三个核心来源形成设计判断。它们相互补充，但不能混为同一套作者观点。

### 2.1 Refactoring UI：视觉结构与界面表达

主要回答：**界面应该如何组织和呈现？**

重点参考：

- 从功能而不是页面外壳开始。
- 建立清晰的视觉层级，避免所有元素争夺注意力。
- 建立有限且一致的间距、尺寸、字体和颜色系统。
- 通过留白、分组和相对尺寸表达关系。
- 使用颜色、阴影、深度和重叠表达层次。
- 谨慎使用边框，考虑背景差异和间距等替代方式。
- 认真设计空白状态和默认状态。

适用：Foundation 组件选择后的视觉审查、页面布局、信息层级、组件密度、主题和视觉增强。

边界：Refactoring UI 是视觉设计依据，不应被引用为它没有明确讨论的动画参数或动效规则。

来源记录：项目已审核的《Refactoring UI》PDF、章节和页码见 [REFACTORING_UI_BOOK.md](./REFACTORING_UI_BOOK.md)。

### 2.2 设计垂点：交互关系与功能性动效

主要回答：**元素之间应该如何响应、协作和保持连续？**

重点研究：

- Functional Motion：动效应解释状态、关系或操作结果。
- Springen：相邻或属于同一组的目标可以共享背景、浮层或交互状态。
- HoverFill、共享指示器和共享 Tooltip。
- 连续切换、首个提示延迟与组内后续快速响应。
- 范围提示合并、惯性、转盘和手势。
- 添加、删除、展开、收起时的空间连续性。

适用：识别同组控件、共享状态、连续指针交互、列表变化、导航、浮层、手势和组件组合。

边界：共享状态只适用于真正互斥、属于同一交互组的瞬时状态。独立选择、独立业务状态和嵌套操作不得为了视觉连续而错误合并。

### 2.3 Emil Kowalski：运动品质与动效工程

主要回答：**交互应该怎样运动，才能自然、及时、可控？**

重点研究：

- Easing、Spring、Duration、Transform Origin。
- Stagger、Gesture、速度和位移。
- Animation Frequency：考虑操作频率。
- Interruptibility：动画可被后续输入接手或反向。
- Performance：避免不必要的布局抖动和主线程负担。
- Train Your Judgement：通过同任务 A/B 对照训练判断。

适用：动效机制选择、时间与曲线、连续输入、快速反向、动画中断、性能和 A/B 评审。

边界：Spring 不是所有动效的默认答案；参数不能脱离组件尺寸、运动距离、输入频率和用户任务成为全局硬编码。

### 2.4 归因规则

每条知识、配方和实现必须标明来源性质：

- **AUTHOR_EXPLICIT**：来源作者明确表达的观点或实践，必须有可复核的文章位置或 PDF 页码。
- **UI_LAB_DERIVED**：UI Lab 综合多个来源、结合工程场景推导出的规则，必须写明推导依据，不得冒充作者原话。
- **AI_EXPLORATION**：AI 或开发者提出的新方案，必须经过实验与审核，不能自动升级为正式原则。

作者原文、编辑释义、UI Lab 推导和 AI 实验必须分开存储和展示。

---

## 3. 设计决策顺序

任何页面设计、组件选择或交互增强任务，都按以下顺序进行。不得先挑一个炫酷效果，再倒推它应该放在哪里。

### Step 1 — Understand the task：理解用户目标

识别：

- 用户要完成的业务任务。
- 主要用户和使用场景。
- 主要操作与成功结果。
- 使用频率（高频、普通、低频）。
- 设备环境（桌面、触屏、键盘、混合）。
- 用户明确提出的约束（保持布局、品牌、业务行为、性能等）。

不明确且会影响实现的关键事实应先澄清；不得凭猜测修改业务语义。

### Step 2 — Select foundation：选择基础实现

优先检查用户项目已有组件和依赖，再查询 Foundation Library。

比较：

- 语义是否匹配。
- API 和 Slots 是否满足需求。
- 技术栈与版本是否兼容。
- 无障碍和键盘行为。
- 维护状态和依赖成本。
- 许可证及素材权限。
- 是否已经存在可复用实现。

不得仅因另一个组件外观更炫就替换成熟业务组件。

### Step 3 — Assess visual structure：视觉审查

依据 Refactoring UI 检查：

- 信息主次是否清楚。
- 主要操作是否突出。
- 字体、颜色和间距是否一致。
- 内容密度是否合理。
- 分组关系是否清楚。
- 深度、阴影、重叠和装饰是否有目的。
- 空白、加载和错误状态是否完整。

先修复结构和层级问题，再考虑动效。不得用 Glow、Gradient、Beam 或粒子掩盖糟糕的布局和信息层级。

### Step 4 — Assess interaction relationships：交互关系审查

依据设计垂点检查：

- 哪些目标属于同一交互组？
- 是否需要共享 Hover、Focus、Tooltip 或 Indicator？
- 状态切换是否连续？
- 操作是否有明确反馈？
- 是否存在独立业务状态或嵌套交互？
- 是否需要惯性、拖动、长按、展开或合并？
- 添加、删除和重排是否需要空间连续性？

只在交互语义一致时共享状态。不要为了统一视觉把互不相关的控件绑在一起。

### Step 5 — Specify motion：确定运动机制

依据 Emil 的动效工程原则选择：

- 无动画 / 即时状态变化。
- 短时 transition。
- Keyframes。
- Spring。
- Gesture / inertia。
- Stagger。
- Shared layout / morphing。

明确：

- 触发条件。
- 初始状态和结束状态。
- 进入与退出。
- Duration / Easing / Spring。
- 变换原点和运动方向。
- 重复输入、反向和中断。
- Reduced Motion 行为。
- 性能成本。

参数是场景化决策，不使用一套固定值套所有组件。

### Step 6 — Match and reject：匹配并排除方案

从 Enhancement Recipes 和 Advanced Components 检索候选。

每个候选都必须检查：

- 组件语义兼容性。
- 所需事件、状态、Slots 和能力是否存在。
- 依赖和技术栈是否兼容。
- 与现有增强是否冲突。
- 是否影响业务操作、键盘、触屏和无障碍。
- 是否符合用户要求的动效密度和视觉风格。
- 许可证、源码和素材是否允许目标使用方式。

输出至少一个推荐方案；有意义时提供多个备选。也必须记录重要的被拒绝方案及理由。没有合适候选时，允许不增强。

### Step 7 — Implement and verify：实现与验证

实现前定义状态机和验收标准。

实现后检查：

- 初始、Hover、Focus、Active、Disabled 等适用状态。
- 进入、退出、快速反向和动画中断。
- 键盘与触屏行为。
- Reduced Motion。
- 响应式。
- 业务事件和数据不变。
- 性能和浏览器实际行为。

代码能运行不代表设计优秀；截图相似不代表交互已验证。

---

## 4. 组件角色与增强兼容规则

### 4.1 Foundation Component

每个基础组件应提供可供匹配引擎使用的语义契约：

- componentRole
- capabilities
- events
- states
- slots
- interactiveRegions
- constraints
- dependencies
- accessibility
- responsiveBehavior

扫描结果必须区分静态代码事实、AI 推断和未知信息，并附置信度或证据。组件名称不能代替语义识别。

### 4.2 Enhancement Recipe

每个增强配方至少声明：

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

示例：

- Magnetic：适用于明确的指针目标；不适合需要稳定精确定位的高密度控件。
- Spotlight：适合需要局部强调的容器；不能影响内容可读性和点击区域。
- Shared HoverFill：适用于同一组、同一时间只有一个瞬时高亮目标的交互；独立多选状态必须独立保留。
- Morphing Dialog：需要可靠的起点、终点、焦点管理和回退方案。
- Stagger：只在有助于建立阅读顺序时使用；不应拖慢高频任务。
- Border Beam / Particle：属于装饰或强调效果时，必须控制对比度、频率和运动负担。

以上是兼容性判断示例，不是对所有实现的无条件许可。

### 4.3 Composite Component

如果一个作品具有独立结构、业务状态和复杂交互，应保留为完整高级组件，不要强行拆成单个 Recipe。

---

## 5. 视觉、交互与动效的质量门槛

进入候选推荐前先通过硬性门槛：

1. 业务功能和组件语义匹配。
2. 不破坏原有业务行为。
3. 技术栈、依赖和版本兼容。
4. 许可证和素材使用权限通过。
5. 键盘、焦点和触屏方案明确。
6. Reduced Motion 有合理退化。
7. 性能风险可接受。
8. 不存在未解决的阻断缺陷。

通过硬性门槛后，才比较设计质量。建议排序维度：

| 维度 | 权重 |
| --- | ---: |
| 业务与语义匹配 | 20 |
| 交互质量与可预测性 | 20 |
| 视觉协调性 | 15 |
| 动效自然程度 | 15 |
| 连续性与可中断性 | 10 |
| 实际使用价值 | 10 |
| 实现与维护成本 | 10 |
| **合计** | **100** |

评分只用于候选排序，不可覆盖硬性门槛，也不能代替浏览器证据和人工判断。

### 明确禁止

- 不为动效而动效。
- 不给所有 Card 统一添加 Spotlight。
- 不给所有 Button 统一添加 Magnetic。
- 不在高频操作中引入不必要延迟。
- 不叠加互相冲突的动画机制。
- 不用特效掩盖视觉层级问题。
- 不在未理解业务语义时修改组件。
- 不破坏键盘、焦点、触屏和已有业务事件。
- 不将未验证的 AI 推导标记为作者原则。
- 不以测试通过或代码运行成功宣称设计优秀。

---

## 6. A/B 设计评审规范

A/B 比较必须改变一个有意义的设计决策，而不是只换颜色或微调无关参数。

两侧应尽量保持：

- 同一任务。
- 同一内容和数据。
- 同一视口。
- 同一业务功能。
- 独立的交互状态。

可以比较：

- 独立 Hover 背景 vs Shared HoverFill。
- Transition vs Spring。
- 立即状态反馈 vs 分阶段反馈。
- 普通 Drawer vs 可拖动 Snap Point Drawer。
- 静态卡片 vs Spotlight / Tilt。
- 每个 Tooltip 独立出现 vs 共享 Tooltip Layer。

评审记录：

1. A/B 的具体差异。
2. 各自解决的问题。
3. 适用场景。
4. 不适用场景。
5. 视觉和交互取舍。
6. 实际操作观察。
7. 测量数据（如有）。
8. 人工判断及判断者。
9. 未验证的设备或浏览器。

不要让 AI 单独给自己打分并宣布胜出。性能测量与主观观感必须分开记录。

---

## 7. 智能增强与抽卡的共同约束

### 智能增强

用户表达目标后：

1. 分析页面和组件。
2. 识别业务语义及可增强区域。
3. 先检查视觉结构。
4. 检索适配 Recipe 和 Advanced Components。
5. 制定页面级增强计划。
6. 控制整体动效密度和组件间一致性。
7. 生成可预览方案。
8. 展示推荐理由、取舍和被拒绝方案。
9. 用户确认后进入代码应用流程。

不要为了“高级一点”给整页所有组件添加动画。

### 组件抽卡

1. 以用户真实组件为目标。
2. 先过滤不兼容方案，再随机抽取。
3. 各变体尽量只改变一个主要交互机制。
4. 保留相同数据、布局和业务行为。
5. 每张卡必须真实运行，不得以静态图冒充。
6. 支持反复抽取、比较、收藏和恢复基础版。
7. 选择结果必须能够关联到具体 Recipe、实现和补丁。

---

## 8. 来源、许可与独立实现

每个外部组件或参考作品必须区分：

- 上游源码直接使用。
- 经许可的上游源码适配。
- 基于公开行为独立设计实现。
- UI Lab 原创。
- 仅元数据或研究候选。

不得把公开 Demo 的可见性当成源码再分发许可。不得把复刻 Skill 当作规避许可证的手段。

对于限制源码再分发的来源：

- 先核对具体版本和完整许可证。
- 仅观察允许访问的公开演示。
- 将可观察行为转化为独立行为规格。
- 不复制受限源码、隐藏资源或未经授权的素材。
- 独立设计实现，并保留开发过程和素材来源。
- 高度相似的独特视觉表达应单独审查；独立写代码不自动消除知识产权风险。

---

## 9. Design Decision Record：每次重要设计决策的输出

每次自动增强、重要组件选择或抽卡生成，至少输出：

1. **User Goal**：用户想完成什么。
2. **Current State**：当前组件结构、业务行为和已知约束。
3. **Foundation Choice**：基础组件选择及理由。
4. **Visual Assessment**：视觉问题与依据。
5. **Interaction Assessment**：交互关系与依据。
6. **Motion Specification**：运动机制和参数。
7. **Candidates**：候选方案及兼容性。
8. **Rejected Options**：重要淘汰方案和原因。
9. **Recommendation**：推荐方案和置信度。
10. **Trade-offs**：代价和适用边界。
11. **Evidence**：作者原文、UI Lab 推导、代码和浏览器证据。
12. **Verification**：测试结果及未验证事项。

简单任务可以简化展示，但内部决策仍应保留来源和约束。

---

## 10. 与项目系统的强制关联

本宪章不是孤立文档。以下系统必须遵循：

- Foundation Selector：遵循第3、4节。
- Project Analyzer / Semantic Component Mapper：遵循第3、4节，并区分事实、推断和未知。
- Enhancement Matcher / Planner：遵循第3、5、7节。
- Interaction Recipe Engine：每条 Recipe 必须满足第4、5、8节。
- ui-lab-interaction-design Skill：实现前读取本宪章。
- frontend-recreation Skill：遵循第8节的来源和许可边界。
- Variant Generator：遵循第6、7节。
- Preview / Chromium Evaluation：遵循第5、6节。
- Patch Executor：遵循用户确认、最小化补丁、业务行为保留和回滚要求。

若代码、Skill 或旧文档与本宪章冲突，应先识别冲突并提出修正，不得静默绕过。

---

## 11. 规范维护

本宪章是 UI Lab 的项目级设计规范。

新增规则必须：

- 指出解决的问题。
- 说明来源（作者明确观点、UI Lab 推导或实验结果）。
- 记录适用条件和反例。
- 说明影响哪些系统。
- 经过人工审核后才能成为正式规则。

不要为了让规范看起来完整而制造未经验证的规则。保留未知和争议，并通过 A/B 实验解决。

**最终判断标准：AI 不只是知道有哪些组件和动画，而是能够解释为什么选择它、为什么不选择其他方案，并在真实项目中安全地实现和验证。**

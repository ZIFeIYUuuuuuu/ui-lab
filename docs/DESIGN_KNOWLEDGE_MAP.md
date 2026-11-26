# Design Knowledge Map

设计知识库在 /design-knowledge 同时检索设计垂点、Emil Kowalski 和《Refactoring UI》。同一组记录进入 Knowledge Search。网页按关键词、主题和来源筛选，每张知识卡可以展开应用条件、反例和定位证据。

## 核心来源覆盖

| 来源 | 研究范围 | 可复核证据 |
|---|---|---|
| 设计垂点 | 当前目录 30 篇，已建立文章正文和编辑笔记。重点覆盖共享背景、浮层连续性、范围提示、错落、惯性、增删和按压。 | 文章、章节位置、作者和内容指纹。[设计垂点目录](https://wxad.design/abc/) |
| Emil Kowalski | 主页 7 篇，另核实作者站 3 篇公开文章，共 10 篇。重点提取曲线、时长、频率、速度、弹簧、变换原点、A/B、中断和帧性能。 | [主页](https://emilkowal.ski/) · [Good vs Great Animations](https://emilkowal.ski/ui/good-vs-great-animations) · [Great Animations](https://emilkowal.ski/ui/great-animations) · [Train Your Judgement](https://emilkowal.ski/ui/train-your-judgement) |
| Refactoring UI | 使用项目原 235 页 PDF 复核九章、50 条原书原则、108 个证据位置及其中 58 条图示。 | 印刷页、物理页、分节、PDF SHA-256 和页指纹。[逐章记录](./REFACTORING_UI_BOOK.md) |

以上是既有知识库的审计范围；具体知识条目仍以其各自证据和审核状态为准。

## Design Constitution V2 的补充参考来源

以下来源已纳入项目设计规范的参考范围，但不代表它们的全部文章、指南或页面已经采集、全文审阅或导入 Knowledge Search。

| 来源 | 领域 | 类型 | 状态 |
|---|---|---|---|
| [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) | 平台体验、用户控制、一致性、输入和动效 | PLATFORM_GUIDELINE | 参考范围已登记，具体主题待逐条审阅 |
| [Nielsen Norman Group](https://www.nngroup.com/articles/ten-usability-heuristics/) | 可用性启发式、错误预防、认知负担 | USABILITY_HEURISTIC | 参考范围已登记，具体文章待逐条审阅 |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Web 无障碍可测试成功准则 | NORMATIVE_STANDARD | 已纳入默认验收依据，需按适用条款记录证据 |
| [GOV.UK Design System](https://design-system.service.gov.uk/) | 表单、错误、确认、任务流程和状态 | DESIGN_SYSTEM_PATTERN | 参考范围已登记，具体模式待逐条审阅 |
| [web.dev](https://web.dev/articles/animations-guide) | 动画实现、浏览器渲染和性能 | ENGINEERING_GUIDANCE | 参考范围已登记，具体建议待逐条审阅 |
| [React Aria](https://react-spectrum.adobe.com/react-aria/) | 语义、键盘、焦点和组件行为实现参考 | IMPLEMENTATION_REFERENCE | 实现参考，不作为规范标准 |

详细类型、权威边界、版权和审阅要求见 [Source Register](./design-constitution/11-source-register.md)。

## 知识如何使用

| 主题 | 来源证据与工程判断 |
|---|---|
| 设计原则 | Agents with Taste 将偏好转化为可说明的差异。UI Lab 评审把同任务 A/B、输入过程和用户代价放在一起，保留反例与适用条件。 |
| 交互模式 | Springen 用同一色面承接相邻目标。UI Lab 选用显式分组，区分指针、焦点、触屏和跨组退出。独立多选保留各自状态。 |
| 微交互 | 设计垂点和 Emil 的文章提供实践依据；UI Lab 验收键盘焦点、逃逸方式与说明文本的一致性。 |
| 动效原则 | 转盘案例讨论释放速度与落点；Emil 讨论用户操作频率与曲线。对连续手势测重抓，对高频命令测反馈延迟。 |
| 视觉层级 | 《Refactoring UI》为文字、颜色、留白、图片和空白状态提供依据；工程规则以原书页码、主题与实测可读性分别校核。 |
| 空间关系 | 《Refactoring UI》提供留白、分组和高程线索；浮层翻转与变换原点分别追溯至对应文章或 UI Lab 推导。 |
| 可用性 | NN/g 启发式用于发现问题；Apple HIG 提供平台语境；具体产品判断必须结合任务和实际测试。 |
| 无障碍 | WCAG 2.2 提供可测试成功准则；React Aria 可作为实现参考，不能替代完整合规评估。 |
| 状态与反馈 | GOV.UK 模式用于研究表单和服务流程；具体状态必须与真实业务结果一致。 |
| 工程性能 | web.dev 指导浏览器性能分析；必须在目标页面、设备和浏览器上测量。 |

## 归因规则

每条知识必须区分：

- AUTHOR_EXPLICIT：作者明确表达，保留原文定位。
- UI_LAB_DERIVED：UI Lab 综合推导，记录推导链。
- AI_EXPLORATION：AI 或开发者实验，未经审核不得成为正式原则。

来源登记、内容审阅、编辑提取、证据复核和人工批准是不同状态。不得将来源登记说成全文审阅。

## 使用方式

通过 Knowledge Search 检索具体证据，通过 Interaction Recipe Engine 获取可实现配方，通过 Design Constitution 决定是否适用。

~~~sh
pnpm --filter @ui-lab/design-knowledge knowledge search 'HoverFill' --topic interaction-patterns
pnpm --filter @ui-lab/design-knowledge knowledge search --source refactoring-ui-book --topic visual-hierarchy
pnpm --filter @ui-lab/design-knowledge ingest --check
pnpm --filter @ui-lab/design-knowledge ingest-book /absolute/path/RefactoringUI.pdf --check
~~~

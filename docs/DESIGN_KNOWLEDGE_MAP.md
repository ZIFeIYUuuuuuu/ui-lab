# Design Knowledge Map

设计知识库在 `/design-knowledge` 同时检索设计垂点、Emil Kowalski 和《Refactoring UI》。同一组记录进入 Knowledge Search。网页按关键词、主题和来源筛选，每张知识卡可以展开应用条件、反例和定位证据。

## 来源覆盖

| 来源 | 研究范围 | 可复核证据 |
| --- | --- | --- |
| 设计垂点 | 当前目录 30 篇，全部正文解析，每篇至少一条编辑笔记。重点补充共享背景、浮层连续性、范围提示、错落、惯性、增删和按压。 | 文章、章节位置、作者和章节内容指纹。[设计垂点目录](https://wxad.design/abc/) |
| Emil Kowalski | 主页 7 篇，另核实作者站 3 篇公开文章，共 10 篇。重点提取曲线、时长、频率、速度、弹簧、变换原点、A/B、中断和帧性能。 | [主页](https://emilkowal.ski/) · [Good vs Great Animations](https://emilkowal.ski/ui/good-vs-great-animations) · [Great Animations](https://emilkowal.ski/ui/great-animations) · [Train Your Judgement](https://emilkowal.ski/ui/train-your-judgement) |
| Refactoring UI | 使用项目原 235 页 PDF 复核九章、50 条原书原则、108 个证据位置及其中 58 条图示。 | 印刷页、物理页、分节、PDF SHA-256 和页指纹。[图示与逐章记录](REFACTORING_UI_BOOK.md) |

这两个公开文章来源共增加 51 条可检索编辑笔记。原有知识 ID 和关系继续可用。PDF 的章节、定位与图示在原书数据中统一维护，书籍原文及图页由持有者本地保管。公开文章记录保存事实定位、指纹与编辑释义。

## 知识如何使用

| 主题 | 来源证据与工程判断 |
| --- | --- |
| 设计原则 | Agents with Taste 要求把偏好转化为可说明的差异。UI Lab 评审把同任务的 A/B、输入过程和用户代价放在一起，保留反例与适用条件。 |
| 交互模式 | Springen 用同一色面承接相邻目标。UI Lab 选用显式分组，区分指针、焦点、触屏和跨组退出。独立多选保留各自状态。 |
| 微交互 | 《7 Practical Animation Tips》讨论首个提示延迟和组内即时切换。UI Lab 验收键盘焦点、逃逸方式与说明文本的一致性。 |
| 动效原则 | 转盘案例讨论释放速度与落点；Emil 讨论用户操作频率与曲线。对连续手势测重抓，对高频命令测反馈延迟。 |
| 视觉层级 | 《Refactoring UI》第二、四、五章为文字、颜色和主次动作提供依据，第七、八章覆盖图片和空白状态。工程规则以原书页码、主题与实测可读性分别校核。 |
| 空间关系 | 《Refactoring UI》第三、六章给出留白、分组和高程线索；浮层翻转与变换原点分别从设计垂点和 Emil 的文章追溯。运动机制归属于对应文章或 UI Lab 自己的推导。 |
| 动画工程 | Drawer 的手势性能案例与 Great Animations 的中断案例分别约束渲染路径和事件可接手性。UI Lab 用实际 DOM、帧指标和快速反向操作复核。 |

新增卡片以 `ORIGINAL_PRACTICE` 储存作者所表达的实践，`mapGuidance` 的适用条件、实现、取舍与反例标记为 `PRINCIPLE_DERIVED`。原有书籍条目继续使用既有逐字段归因和派生配方。编辑笔记只在已复核的章节指纹匹配时进入索引；原文章节变化后，采集器会把该笔记列为待重审。编辑提取与人工批准仍是独立状态。

```sh
pnpm --filter @ui-lab/design-knowledge knowledge search 'HoverFill' --topic interaction-patterns
pnpm --filter @ui-lab/design-knowledge knowledge search --source refactoring-ui-book --topic visual-hierarchy
pnpm --filter @ui-lab/design-knowledge ingest --check
pnpm --filter @ui-lab/design-knowledge ingest-book /absolute/path/RefactoringUI.pdf --check
```

# P2-3 统一设计智能检索

`@ui-lab/knowledge-search` 从现有 Registry 和知识快照读取组件、组件库、文章、书籍及结构化知识。原始 ID、固定提交、作者及章节、书籍印刷页与物理页等证据可回查。目录加载时重新验证知识定位及其依赖。搜索分数、证据归属、人工复核状态、许可证和当前项目兼容性分别记录。

## 运行

```sh
pnpm --filter @ui-lab/knowledge-search prepare-model
pnpm --filter @ui-lab/knowledge-search knowledge-search search '聚光卡片' --kind component --component-type card --framework React --styling "Tailwind CSS"
pnpm --filter @ui-lab/knowledge-search knowledge-search get recipe/book-card-spacing-depth
pnpm --filter @ui-lab/knowledge-search knowledge-search source shadcn-ui/dialog
pnpm --filter @ui-lab/knowledge-search evaluate
pnpm --filter @ui-lab/knowledge-search acceptance
```

`search` 默认使用混合检索。加 `--no-semantic` 对照无模型的混合通道，加 `--lexical` 运行固定的关键词基线。用 `--source`、`--review` 和 `--evidence` 限定证据，`--license` 与 `--require-source` 限定 Registry 条件。显式源码读取由原 Registry 核验固定版本和授权。shadcn/ui Dialog 在该快照中只能查询元数据与官方文档。

对于已有的 P1 只读扫描 JSON：

```sh
pnpm --filter @ui-lab/knowledge-search knowledge-search analyze '改善窄屏布局' \
  --report /absolute/path/to/scan.json \
  --selected 'src/app/component-lab/preview.tsx#PreviewCard' \
  --purpose controls --business '预览卡承载独立演示控件，容器不可点击。'
```

TypeScript 入口用 `loadKnowledgeSearch()` 获取 `get`、`search`、`searchHybrid`、`relations`、`assess` 和 `readComponentSource`。用 `projectContext(report, selection)` 形成画像，或用 `analyzeDirections(engine, { report, selection, goal })` 直接获取设计方向、排除项和证据缺口。需要项目画像时使用 P1 已批准范围内生成的报告。用途来自调用者说明时会明确标注；仅有命名或静态引用时，交互行为仍需确认。

## 本地模型与索引

采用 Transformers.js 3.8.1 在 CPU 上运行 Multilingual E5 Small 的 ONNX q8 版本。固定模型修订 `761b726dd34fb83930e26aab4e9ac3899aa1fa78`，384 维，均值池化并归一化。小型目录使用线性余弦检索。关键词、结构化标签、概念别名及余弦候选经过排名融合，再加入项目适配解释。真实模型准备时下载约 135 MB 并核对四个文件的 SHA-256。查询运行时只加载本机模型。 [原始模型](https://huggingface.co/intfloat/multilingual-e5-small) · [ONNX 版本](https://huggingface.co/Xenova/multilingual-e5-small) · [Transformers.js](https://huggingface.co/docs/transformers.js/en/pipelines)

缓存位于 `~/.cache/ui-lab/knowledge-search`，可用 `UI_LAB_KNOWLEDGE_CACHE` 覆盖。向量缓存按索引格式、模型参数和目录文本指纹隔离。输入是名称、目录元数据、原创结构化知识和标签。用户源码、绝对路径、扫描正文、第三方全文、PDF 与查询历史均无须进入向量缓存。缺少模型或推理失败时，结果显式标记降级，并保留关键词、标签和别名检索。

## 检索评测

评测集共 25 题。18 条基础题在首个提交冻结，7 条留出题在排序定型后确定预期并单独运行。21 条正例参与 Recall@5 和 MRR@5，4 条空结果题另计硬约束违规。替代结果按等价组计算。

| 检索方式 | Recall@5 | MRR@5 | 留出 Recall@5 | 留出 MRR@5 | 硬约束违规 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 关键词基线 | 33.3% | 0.333 | 0% | 0.000 | 0 |
| 混合，语义关闭 | 71.4% | 0.714 | 14.3% | 0.143 | 0 |
| 混合，本地语义开启 | 100% | 0.976 | 100% | 0.929 | 0 |

语义通道补回了六条留出题的相关结果，涵盖英文改写的输入凹入、背景装饰、Toast 后台计时、灰阶色温、产品个性和 Drawer 惯性。灰阶题仍将通用色板原则排在更具体的中性色温原则前，目标排第二。基础题在前五已达到全召回，语义通道未增加其 Recall@5，部分查询增加了相近候选。当前评测反映此快照和已判断的查询。

## 真实 Card 验收

`acceptance` 读 UI Lab Web 的 P1 扫描输出并运行分析。对象为组件实验室的 `PreviewCard`，声明位于 `src/app/component-lab/preview.tsx:17`。本次扫描找到 6 处静态引用，项目声明 Next.js、React 和 Tailwind CSS。经检查页面使用方式，调用者说明这类卡片承载独立演示控件，外层容器不可点击。实际安装版本与设备交互仍待验证。

| 实际输出 | 建议 | 依据 |
| --- | --- | --- |
| `responsive-groups` | 窄屏重排标题、说明和控件，保持读序，分别调整内容宽度与组间距。 | Refactoring UI Card 配方、网格与宽度原则，印刷 72 / PDF 79；卡片限宽图示，印刷 78 / PDF 86。 |
| `reading-hierarchy` | 用字重与对比区分卡片主题、辅助说明和内容，保留控件语义。 | Refactoring UI 层级和视觉重量，印刷 32 / PDF 36；字重与颜色示例，印刷 33 / PDF 37。 |
| `scoped-feedback` | 在同一场景中让反馈落在真正可操作的内部控件，高频动作优先即时。 | 设计垂点 HoverFill 的方向与分组机制，Emil 对高频入口动画的判断。 [设计垂点](https://wxad.design/abc/springen#悬浮填充-hoverfill) · [Emil Kowalski](https://emilkowal.ski/ui/you-dont-need-animations#frequency-of-use) |

三个方向均沿用项目已有 Card。Registry 返回 MIT 的 `shadcn-ui/card` 作为可追溯实现参考，迁移前核对项目内的辅助函数。整卡指针跟随会产生额外点击暗示，因此本场景排除 `magic-ui/magic-card` 与可独立组合的 `motion-primitives/spotlight`。对照运行中的项目报告 `Overview` 是只读用途，分析输出两个静态方向并排除控件反馈。以上是基于证据的设计建议，原书与文章的适用知识按各自复核状态返回。 [Card 实现参考](https://ui.shadcn.com/docs/components/radix/card)

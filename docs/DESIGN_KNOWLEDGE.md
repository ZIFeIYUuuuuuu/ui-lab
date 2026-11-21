# P2-2 设计知识引擎

知识引擎运行在本地 pnpm 工作区。独立适配器读取四个公开来源，内存中的 HTML 解析提取章节、署名、日期、组件提及和媒体元数据。工作区 JSON 快照保存文章索引、章节定位、内容哈希、原创结构化笔记、关系和人工复核状态。 [采集快照](../knowledge/sources/design-knowledge.json)

## 来源与版权

| 来源 | 发现 | 正文成功解析 | 仅引用 | 本次覆盖范围 |
| --- | ---: | ---: | ---: | --- |
| [设计垂点](https://wxad.design/abc/) | 30 | 30 | 0 | 公开目录的全部文章入口，含发芽、跳跃、Drawer 和设计语言 |
| [Emil Kowalski](https://emilkowal.ski/) | 7 | 7 | 0 | 作者主页的全部文章入口，含 Drawer、Toast、动效和 Agents with Taste |
| [Refactoring UI](https://refactoringui.com/) | 1 | 0 | 1 | 官网链接的 Medium 文章返回 HTTP 403，保留署名、日期及已核验的公开小节标题 |
| [Codrops](https://tympanus.net/codrops/tag/button/) | 1 | 0 | 1 | 专题和原文返回 HTTP 403，另从发布者的固定提交核验一份 Button Demo |
| 合计 | 39 | 37 | 2 | 430 个章节或证据位置 |

采集器使用标识明确的请求，检查来源的 robots.txt 规则和索引信号，对同一站点限速，并把访问拒绝列入快照。第三方文章按引用处理，持久化范围为元数据、原文定位、资源链接、计数和原创笔记。正文与示例代码仅用于内存核验。Refactoring UI 保留其公开文章的第 1 和第 7 小节定位，商业书籍不在采集范围。 [作者公开文章](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)

Codrops 两条技术证据来自发布者的 CSS Demo。采集器核对 Demo 的文章链接、定位与 MIT 许可证。MIT 证据仅适用于该代码仓库。 [原文](https://tympanus.net/codrops/2021/02/17/ideas-for-css-button-hover-animations/) · [Demo](https://tympanus.net/Development/ButtonHoverStyles/) · [固定提交的许可证](https://github.com/codrops/ButtonHoverStyles/blob/3976fa1b65dced5d330db43c51081787c3e7b46e/LICENSE)

## 证据与关联

首批有 4 条设计原则、2 条组件模式、4 条交互做法、3 条实现技术和 4 份跨文章配方。43 条关系包括 16 条知识引用、21 条组件类型关联和 6 条 P2-1 组件示例关联。具体的组件 ID 用 Registry API 验证。当前抽屉连接通用 `drawer` 类型，以及原文确实采用的 `radix-ui/dialog` 原语。 [Emil 的抽屉实现](https://emilkowal.ski/ui/building-a-drawer-component#anatomy)

提取由可复查的规则驱动。每条知识关联作者、原文、章节、核验方式、章节哈希和提取时间。规则核验所引用章节的定位与必要术语。正文不可达时，Refactoring UI 证据采用独立核对过的公开标题定位，Codrops 证据采用发布者的固定 CSS 行号。配方明确标记为 `PRINCIPLE_DERIVED`，并组合至少两篇文章。高频入口即时呈现与低频交互通过动效解释变化的做法分别保留适用条件。

文章和章节用稳定 ID 与内容哈希比较版本。相同内容保留版本和复核状态。内容或证据变化时，与之关联的知识和配方产生新版本并回到待复核。已验证文章遇到临时网络错误时保留上次版本，快照会分别记录失败和保留计数。`null` 表示未核实的日期、时间参数或资源计数。复核针对指定知识哈希执行，默认查询可见待复核条目，拒绝项及依赖它的配方不进入常规查询。

## 查询与复验

在 UI Lab 仓库运行以下命令。

```sh
pnpm --filter @ui-lab/design-knowledge knowledge coverage
pnpm --filter @ui-lab/design-knowledge knowledge search --component-type drawer --kind recipe
pnpm --filter @ui-lab/design-knowledge knowledge search --registry-id radix-ui/dialog
pnpm --filter @ui-lab/design-knowledge knowledge get recipe/toolbar-button
pnpm --filter @ui-lab/design-knowledge knowledge relations radix-ui/dialog
pnpm --filter @ui-lab/design-knowledge ingest
pnpm --filter @ui-lab/design-knowledge ingest --check
UI_LAB_LIVE_KNOWLEDGE=1 pnpm test tests/unit/design-knowledge.test.ts
```

人工复核查看 `get` 返回的证据和 `contentHash`，再执行 `knowledge review <id> <contentHash> approved|rejected|pending <说明>`。`search --review approved` 可查询复核通过且依赖也已复核的结果。当前快照中的知识均处于待复核状态。

P2-2.6 的来源覆盖率、正文理解测试、评分和配方修订见 [设计知识质量审计](DESIGN_KNOWLEDGE_QUALITY.md)。配方查询提供可选的 `analysis` 与面向人工复核的 `verificationStatus`。

P2-2.7 的本地中文书版使用独立的 `BOOK` 来源类型，与公开文章共享知识查询、关联和人工复核。参见 [Refactoring UI 书籍接入与验收](REFACTORING_UI_BOOK.md)。

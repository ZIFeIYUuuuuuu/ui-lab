# UI Lab P2-4 设计智能与 Codex MCP

浏览器操作路径为「连接本地代理 → 授权目录 → 扫描项目 → 组件 → 选中项目组件 → Codex 设计分析」。填写目标后，项目报告展示方向、技术取舍、验收建议和来源。浏览器请求通过现有配对会话授权，撤销授权会取消正在执行的分析。

## 启动和复验

本地 MCP 使用官方 `@modelcontextprotocol/sdk` **1.32.2** 及 Zod **4.4.3**，传输为 stdio。下列命令在仓库根目录运行。

```sh
pnpm dev
pnpm agent serve
```

已安装 Node 24.9 或更高版本的 MCP 客户端可直接启动 `node packages/mcp-server/src/stdio.ts`。独立模式可使用知识库和调用方声明的兼容性画像。项目级调用由 Local Agent 附加 P1 已授权扫描。

```sh
pnpm agent design --project "$PWD/apps/web" \
  --selected 'src/app/component-lab/preview.tsx#PreviewCard' \
  --type card --goal '改善视觉层级，保留原功能'
```

```sh
UI_LAB_LIVE_DESIGN=1 UI_LAB_LIVE_CODEX=1 UI_LAB_LIVE_REGISTRY=1 \
  UI_LAB_LIVE_SEMANTIC=1 UI_LAB_REFACTORING_PDF=/path/to/RefactoringUI.pdf \
  pnpm test
UI_LAB_LIVE_DESIGN=1 UI_LAB_LIVE_CODEX=1 pnpm test:e2e --workers=1
```

默认使用 PATH 上的 `pdftotext`。可通过 `UI_LAB_PDFTOTEXT` 指定本地 Poppler 二进制。PDF 用例核对已有文件和快照证据，运行后保留入库历史。语义检索沿用 P2-3 的本地模型缓存与降级状态。

## 运行方式

1. P1 会话持有项目目录授权。Local Agent 按扫描中的组件 ID 读取一个已授权文件，比对 SHA-256。本地解析 JSX 后，发送选中组件的相对位置、标签层次、已知事件属性和项目画像。JSX 的文本、属性值、文件全文和秘密文件留在本机。
2. Local Agent 启动独立 Codex App Server。每次运行有独立的临时工作区和 `CODEX_HOME`，复用已有文件登录。通过启动参数注入唯一的 `ui_lab` MCP。模型线程使用 `ui-lab-readonly`，审批为 `never`，项目文件无模型侧挂载，网页搜索、项目指令、Shell 和插件关闭。
3. MCP 子进程使用临时目录中的作用域文件，项目数据保留选中组件、声明的技术栈和静态定位。源代码工具只使用 Registry 记录的固定上游提交，校验源码及许可声明 SHA-256。日志仅含进程和调用元数据。stdio 的标准输出专用于 JSON-RPC，执行摘要写到标准错误和会话私有审计文件。
4. Codex 通过工具获取证据。Local Agent 用本轮已完成工具中的真实 ID 验证回复引用。作者原始实践的标签需要对应原始证据。缺失有效依据的推导会从建议中移除，留下待验证提示。快照中的 `PENDING_REVIEW` 状态保留。
5. 关闭分析或撤销授权后退出会话，回收临时目录。注册发现使用本机生成协议的 `mcpServerStatus/list`，直接调用核验使用 `mcpServer/tool/call`，模型主动调用核验使用 `item/completed` 的 `mcpToolCall`。 [Codex MCP 配置](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) · [App Server 协议](https://learn.chatgpt.com/docs/app-server)

| 工具 | 输入和结果 |
| --- | --- |
| `search_components` | 根据自然语言检索 P2-3 统一索引。可按类型、能力、框架、样式、视觉和交互标签、许可证筛选，返回真实 Registry ID、组件类别和匹配理由。 |
| `get_component` | 用精确 Registry ID 获取组件库、Props、变体、依赖、许可证、官方文档和固定版本。仅可分发的条目展示源码文件。 |
| `get_component_source` | 用 ID 和可选精确文件路径读取审核、固定且可分发的源码及原许可声明。依赖展开提供元数据。受限条目返回限制原因和官方文档。 |
| `search_design_knowledge` | 用问题、类型、来源或证据等级查知识快照。网页引用保留作者和章节定位，书籍引用保留章节、两套页码和证据 ID。 |
| `get_design_recipe` | 用精确 ID 查询已索引配方，可按目标组件或 Registry ID 过滤。展开关联原则、模式、交互、实现技术、质量规则和复核状态。 |
| `search_interaction_recipes` | 按场景或组件类型查询交互配方。 |
| `get_interaction_recipe` | 读取状态机、React 实现、输入方式、浏览器证据和质量评价。 |
| `check_component_compatibility` | 对已授权扫描或调用者声明的画像做 P2-3 检查。分清声明依赖、静态引用和未知的安装版本。返回改造条件及集成方式。 |
| `analyze_design_options` | 对授权作用域内选定组件调用 P2-3 的方向融合。返回 Card 的可用方向、淘汰原因和缺口。Button、Dialog、Drawer 由 Codex 调用原始知识和 Registry 工具完成综合。 |

工具参数按 JSON Schema 校验，具有结构化成功或失败结果。超时和取消传播至 Registry 请求。P2-3 的本地推理无取消接口，取消调用时停止等待和返回结果，回收子进程时终止剩余工作。

## 真实设计验收

真实项目为仓库内的 `apps/web`。下表引用的是 Codex CLI 0.169.1 的四次真实分析，来源以本地已入库快照为准。未安装组件或生成候选工作区。

| 场景 | 观察和建议结果 | 证据摘要 |
| --- | --- | --- |
| PreviewCard | 静态容器有六处引用，内部承载独立表单、Tabs 和浮层触发器。方向一用标题字重、间距和内容分组改善阅读顺序。方向二用轻微底色区分预览区。排除整卡悬停和入场动效。 | `shadcn-ui/card` 经兼容检查，需核对 `cn`。Refactoring UI ch2 印刷 32 / PDF 36（字重），ch6 印刷 167 / PDF 182（平面深度），Card 配方 ch3 印刷 72 / PDF 79。另召回设计垂点 HoverFill、Emil 的高频操作原则。 |
| Button | 同一预览区域中三个 Button 有点击处理，一个禁用。优先把并列示例与状态反馈分组。只有存在明确主操作时才提高一个按钮的对比度。当前缺少相邻同级操作的证据，排除 HoverFill。 | 真实 `shadcn-ui/button`，Refactoring UI ch3 印刷 83 / PDF 92（间距分组），ch2 印刷 52 / PDF 58（操作层级），设计垂点 HoverFill。 |
| Drawer 迁移 | 真实选择为有触发器、标题、描述和关闭入口的 Dialog 预览。拟议先复用模态焦点管理验证底部布局，在有移动端需求时测试可取消的下拉关闭。项目未扫描到真实 Drawer，滚动与手势表现需单独实测。 | 设计垂点浮层模式、Emil 的 `technique/direct-drawer-transform` 与 `interaction/drawer-dismiss`、Refactoring UI 高程规则。受限的 `shadcn-ui/dialog` 仅作设计参考。 |
| 静态指标 | `Overview` 的 `dl/dt/dd` 指标组用来扫读数据。两种建议都保持静态，分别调整字重与间距或用轻微底色组织指标。排除滚动计数、错峰入场和指针跟随。 | Refactoring UI 字重、间距和 Card 配方。设计垂点 HoverFill 用于验证排除理由。 |

网页定位可复验。 [设计垂点 HoverFill](https://wxad.design/abc/springen#%E6%82%AC%E6%B5%AE%E5%A1%AB%E5%85%85-hoverfill) · [设计垂点 Spross](https://wxad.design/abc/spross) · [Emil 高频交互](https://emilkowal.ski/ui/you-dont-need-animations#frequency-of-use) · [Emil Drawer 拖拽](https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture) · [Emil Drawer 滚动](https://emilkowal.ski/ui/building-a-drawer-component#scrolling)

原始建议由模型产生，编程接口提供源证据与已知约束。浏览器允许检验建议呈现和来源。最终布局、对比度、实际安装版本、Client Component、触屏滚动与拖拽、焦点恢复和实际渲染性能仍需以真实界面验证。P2-5 可在工作台复用本阶段的证据 ID、复核状态、淘汰记录以及工具运行 ID。

## 调用日志和验收对照

直接调用审计来自真实 Codex App Server 会话。UTC `2026-11-22T17:28:20.606Z` 收到初始化完成事件，工具清单为七项。下表的数字是该 MCP 会话中的 JSON-RPC 请求 ID。

| 工具 | 调用 ID | 耗时 | 实际结果 |
| --- | ---: | ---: | --- |
| `get_component` | 4 | 1 ms | Registry 精确命中 `shadcn-ui/card`。 |
| `search_components` | 5 | 2697 ms | `shadcn-ui/card` 排首。 |
| `get_design_recipe` | 6 | 13 ms | 命中 `recipe/book-card-spacing-depth`。 |
| `get_component_source` | 7 | 594 ms | 回传固定提交的 Card 源码，匹配 Registry SHA-256 与许可声明。 |
| `get_component_source` | 8 | 0 ms | `shadcn-ui/dialog` 只返回官方文档和限制原因，额外路径穿越请求 ID 9 返回 `FORBIDDEN`。 |
| `search_design_knowledge` | 10 | 13 ms | HoverFill 返回设计垂点章节链接。 |
| `check_component_compatibility` | 11 | 1 ms | 依据真实扫描返回 Card 适配和版本证据。 |
| `analyze_design_options` | 12 | 45 ms | 方向列表包含 `reading-hierarchy`。 |

集成测试终止 MCP 子进程，旧连接立即报错。重新启动后重新发现七项工具，并成功读取同一 Registry 条目。已核对外来站点、未配对请求、撤销后请求、其他项目 ID、额外源码路径、越权项目选择及变更后的组件哈希均被拒绝。

| 任务 | Codex 主动发出的调用 ID | 证据 |
| --- | --- | --- |
| PreviewCard CLI | `exec-26b68097-47a7-44b7-a7cd-744d62521446` | 知识检索完成。 |
| Button CLI | `exec-3e2e0ca2-815e-4408-9214-7177c43e1174` | 设计配方返回操作层级。 |
| Drawer 迁移 CLI | `exec-20720479-6819-45ae-8fb3-c5eed7b8b6bc` | 设计知识检索完成，作为滚动和关闭方案的参考。 |
| 静态指标 CLI | `exec-1fac24e6-d3b1-424c-b093-00b3b55128a8` | 方向融合完成。 |
| PreviewCard 浏览器 | `exec-6d5003b9-2228-451b-93ea-8db6434e1e1e` | 获取设计配方，浏览器显示可展开来源。 |

回归覆盖 P1 只读扫描、P2-1 固定 Registry 源码与许可、P2-2 知识引擎、P2-2.6 来源质量、P2-2.7 本地 PDF 页码与指纹、P2-3 本地向量检索与降级。两项第三方站点在线复核与重采集用例保留为显式可选测试。

本地 TypeScript 检查和生产构建通过。完整 Vitest 回归为 **100 通过、2 个第三方站点在线复核与重采集测试跳过**。Chromium 为 **8 通过**，包含真实浏览器配对、组件选择、Codex 调用和展示来源。静态指标的自动化验收校验结构化 `motionRecommendation: "static"`。

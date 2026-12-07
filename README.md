# Frontend Design Knowledge System

将设计经验组织为可追溯、可运行、可迁移的知识单元。原始数组中的 156 条均已建设，共有 469 个可运行入口。每条规则的实现状态、浏览器证据与原始审核状态可在详情页查看。

[逐条交互验收](reports/component-interactions/index.html)收录 156 个核心组件的实现位置、开源导出、相近任务和实操证据。推荐与反例分别在桌面和 390px 窄屏运行，详情页另验两侧状态隔离。为了解释同一规则，两个变体共用各自的业务组件。

## UI Lab 桌面设计工作台

在当前目录执行 `pnpm workbench`，打开 [桌面工作台](http://127.0.0.1:5783/workbench/)。工作台的项目库、抽卡和源码应用依赖运行中的本地服务。模型任务使用本机已登录的 Codex CLI。旧项目和版本链接仍可打开，例如 [肖像图册 B](http://127.0.0.1:5783/workbench/?project=portrait&version=B)。

真实任务清单位于 `reports/workbench-runs/<任务编号>/manifest.json`。同目录的 `events.jsonl` 保留 Codex 事件，`source.diff` 记录应用前后差异。版本、批注和操作记录保存在 `workbench/.local/`。独立打开宿主原页可复查实际写入的结果。

## 运行

需要 Node.js 20.19+ / 22.12+ 和 pnpm。建议使用常规 Node 可执行文件；macOS 的 ChatGPT.app 内置 Node 受库签名限制，无法加载 Rollup 原生模块。

```sh
pnpm install
pnpm dev
pnpm validate
pnpm build
```

打开开发服务输出的本地地址。根目录为工作台，`knowledge/**/examples/*/index.html` 为独立示例入口。`dist/` 可作为静态站点目录；不要求业务后端、模型或供应商连接。本次只做本地交付。

浏览器验收脚本是本批的实际操作记录工具，不是 CI 门禁，也没有 fixture、mock、stub 或请求拦截：

```sh
pnpm verify:browser
```

它启动真实本机 Chrome（Chromium 内核），要求已安装 Chrome。`DEMO_URL` 可指定服务地址。报告写入 `reports/browser-results.json`，截图和实际运行视频写入 `reports/evidence/`。浏览器脚本执行后不会擅自将规则审核标记为批准。

## 如何读取一个知识单元

从 `catalog/knowledge-index.json` 按 ID、kind、componentTypes 检索，读取 manifest → rule.md → recommended / avoid / comparison → implementation → references → verificationEvidence。manifest 的文件路径相对于仓库根目录；源码内部 import 则按模块相对路径解析。Rule 中本地链接相对于该条文章。

`evidenceLevel`、`reviewStatus` 原样来自原始记录，`implementationStatus` 和 `demoVerificationStatus` 是独立维度。状态支持 `NOT_IMPLEMENTED / IMPLEMENTED / DEMO_VERIFIED / NEEDS_FIX / VERIFIED`；VERIFIED 仅表示本地验收矩阵完成，跨设备限制仍见报告。

## 目录职责

- `catalog/`：全量原始索引、398 条原始关联、来源注册、依赖注册、示例注册以及只读原始快照。
- `knowledge/{kind}/slug/`：规则文章、manifest、正反/对照入口、可迁移 React 源码、原始记录和证据定位。
- `demo-lab/`：通用工作台；按 glob 载入实际 manifest 和示例，无批次数量或 slug 路由白名单。
- `libraries/`：实际使用版本、MIT 许可证和上游核验资料。
- `reports/`：原始数据结构审计、设计方向、验收、截图、真实浏览器视频及限制。
- `scripts/`：完整性校验、本地构建和本批操作验收工具。
- `website/`：工作台信息架构说明，页面实现复用 `demo-lab/src/`。

增加知识时按实际 kind 创建单元，登记 manifest 和全量索引，再向 example-registry 加入口；Vite 自动收集 HTML 入口。新 kind 使用原始名称回退显示，不需要改核心路由。`scripts/create-units.py` 是本次资料整理的建设脚本，包含当前授权批次内容，未来不应直接重跑覆盖已经人工修订的文章或验收状态。

所有代码均可查看和复制。迁移组件时使用推荐默认参数；显式负例开关仅供案例教学，不应在业务里打开。依赖根据 lockfile 固定，Vaul 官方声明不再积极维护，采用前需重新评估。

原始文件保持只读；`reports/source-audit.json` 记录外部原始文件与本地快照 SHA-256。校验器比较二者，并确认仅创建授权批次知识单元。没有实现 Codex Skill、规则 Agent、CI、自定义 ESLint 或自动更新系统。

## 第二批增量交付

第二批按原始顺序建设第 11–20 条，该批交付时共 20 个完整单元、61 个 HTML 示例入口。原始 JSON、第一批知识文件和原网站样式保持不变。沿用上述运行命令；具体交付与只读网站审查见 `reports/phase-2-acceptance-report.md` 与 `reports/website-audit/audit-report.md`。授权批次登记于 `catalog/build-batches.json`，校验器据此校验新增范围，不将本次数量写死为永久限制。第一批说明作为历史交付保留。


## 第 21–156 条

新增 136 个单元与 408 个推荐、反例和对照入口。六类知识均可从工作台筛选。共享组件位于 `knowledge/shared/`，各单元的 manifest 登记了本地实现和依赖。示例中使用的照片可在 `reports/remaining-source-checks.json` 查到来源。

生产构建后，可在项目根目录分别运行静态服务和浏览器验收。

```sh
python3 -m http.server 5181 --bind 127.0.0.1 --directory dist
```

```sh
node scripts/verify-remaining.mjs
node scripts/verify-remaining-integration.mjs
```

验收脚本可通过 `FIELDNOTES_URL` 指向其他端口。单元验收支持传入原数组的序号，例如 `node scripts/verify-remaining.mjs 29 39 156`。实际操作、截图与录屏保存在 `reports/remaining-evidence/`，范围和限制见 [本批验收报告](reports/remaining-acceptance.md)。

## Quality Evolution V3

整改在独立的 `codex/knowledge-quality-evolution` 分支完成并通过独立技术验收。阅读 [验收契约](reports/quality-evolution/quality-acceptance-contract.md)、[独立验收](reports/quality-evolution/independent-acceptance-report.md) 和 [六项目标验收记录](reports/quality-evolution/final-100x-acceptance-report.md)。

针对静态生产构建，V3 路由和工作台验证可在运行静态服务后执行。标签用于区分不同冻结构建的证据。

```sh
node scripts/quality-evolution/check-routes.mjs http://127.0.0.1:5181/ candidate
node scripts/quality-evolution/check-workbench.mjs http://127.0.0.1:5181/ candidate
node scripts/quality-evolution/measure-site.mjs http://127.0.0.1:5181/ candidate
```

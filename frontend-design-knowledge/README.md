# Frontend Design Knowledge System

将设计经验组织为可追溯、可运行、可迁移的知识单元。原始数据共 156 条，本次仅建设原数组前 10 条；其余索引明确为 `NOT_IMPLEMENTED`，没有对应占位单元。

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

第二批按原始顺序建设第 11–20 条，当前共 20 个完整单元、61 个 HTML 示例入口，后续 136 条仍为 NOT_IMPLEMENTED。原始 JSON、第一批知识文件和原网站样式保持不变。沿用上述运行命令；具体交付与只读网站审查见 `reports/phase-2-acceptance-report.md` 与 `reports/website-audit/audit-report.md`。授权批次登记于 `catalog/build-batches.json`，校验器据此校验新增范围，不将本次数量写死为永久限制。第一批说明作为历史交付保留。

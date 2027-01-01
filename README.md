# UI Lab · 设计知识库、组件展厅与桌面工作台

在知识库查设计依据，在展厅试用交互，再到工作台对照自己的网页选择方案。

## macOS 原生工作台

从 [desktop](desktop/README.md) 打开 Electron 版本。它用原生 WebContentsView 和 CDP 预览可信的本机 React/Vite 与 Next.js 项目。本机 Codex 在 1–3 棵独立 Git 工作树内生成源码，审阅差异并通过双动效检查后才写回。已构建时可直接执行 `open "desktop/dist/UI Lab.app"`。参见 [架构](docs/desktop-architecture.md) 和 [首次验收](reports/desktop-2026-12-22/验收.md)，另见[连续抽卡与微调验收](reports/continuous-2026-12-23/验收.md)和[诊断、设计方法与实时调参验收](reports/p0-2026-12-23/验收.md)。

## 浏览器版启动

推荐使用常规 Node.js 22.12+ 和 pnpm，在仓库根目录运行。macOS 上 ChatGPT.app 内置的 Node 可能无法加载 Rollup 原生模块。

```sh
pnpm install --frozen-lockfile
pnpm workbench
```

`pnpm workbench` 固定使用 5783 端口。也可以运行 `pnpm dev` 启动同一套 Vite 服务，默认端口为 5173，以终端输出为准。

| 本地入口 | 用途 | 主要目录 |
| --- | --- | --- |
| [设计知识库](http://127.0.0.1:5783/) | 阅读 156 条规则，比较 469 个示例入口中的推荐、反例和对照 | `demo-lab/`、`catalog/`、`knowledge/` |
| [组件展厅](http://127.0.0.1:5783/components/) | 按 5 个板块、27 个品类和 6 个场景筛选，打开独立演示并查看来源 | `components/`、`schemas/` |
| [浏览器工作台](http://127.0.0.1:5783/workbench/) | 从[项目库](http://127.0.0.1:5783/workbench/projects/)进入网页，比较方案、批注和应用修改 | `workbench/`、`workbench/server/` |

**原位选版**　从项目库打开已登记的网页，按 Alt+A，选部件或整页。可即时尝试本地组合、请 Codex 创作、合入另一版的部件，再按实际差异写入或撤销。见[接入与操作说明](workbench/next/README.md)及[设计决策](docs/design-briefs/page-composition.md)。

工作台的项目库、抽卡和源码应用依赖本地服务。模型任务还需要本机已登录的 Codex CLI。版本与批注保存在 `workbench/.local/`，任务清单、事件与源码差异保存在 `reports/workbench-runs/<任务编号>/`。

## 组件入库三步

1. 在 `components/<category>/<slug>/` 放入源码与独立的 `demo.html`。
2. 按[组件规范](components/README.md)填写 `component.json`，让 ID 与目录一致，写清来源、改动和许可。
3. 运行 `pnpm sync:components && pnpm validate:components`，再打开[展厅](http://127.0.0.1:5783/components/)试用组件。

## 检查与构建

| 命令 | 作用 |
| --- | --- |
| `pnpm sync:components --check` | 只读对账。漏登、过期、重复或 ID 与路径冲突都会以非零状态退出。 |
| `pnpm sync:components` | 保留已有顺序和精选状态，移除过期记录，追加新组件。有变动才原子替换索引。可加 `--unfeatured` 使新增项默认不精选。 |
| `pnpm validate:components` | 核对登记、清单结构、组件目录内的文件、分类、依赖和知识引用。 |
| `pnpm validate` | 校验知识库及原始资料快照，需要能读取 `reports/source-audit.json` 记录的原始文件。 |
| `pnpm build` | 按 `vite.config.js` 中的多页入口构建并将静态产物写入 `dist/`。组件展厅、独立组件演示与工作台 API 使用本地开发服务。 |

## 知识库验收

[逐条交互验收](reports/component-interactions/index.html)收录 156 个核心实现的位置、开源导出、相近任务和实操证据。浏览器验收需要本机 Chrome 和正在运行的开发服务。若使用 `pnpm workbench`，在另一终端运行以下命令。

```sh
DEMO_URL=http://127.0.0.1:5783 pnpm verify:browser
```

默认服务地址是 `http://127.0.0.1:5173`。报告写入 `reports/browser-results.json`，截图和实际运行视频写入 `reports/evidence/`。浏览器验收不改变规则审核状态。

## 如何读取一个知识单元

从 `catalog/knowledge-index.json` 按 ID、kind、componentTypes 检索，读取 manifest → rule.md → recommended / avoid / comparison → implementation → references → verificationEvidence。manifest 的文件路径相对于仓库根目录。源码内部 import 按模块相对路径解析，文章中的链接相对于该篇文章。

`evidenceLevel`、`reviewStatus` 原样来自原始记录，`implementationStatus` 和 `demoVerificationStatus` 是独立维度。状态支持 `NOT_IMPLEMENTED / IMPLEMENTED / DEMO_VERIFIED / NEEDS_FIX / VERIFIED`。VERIFIED 仅表示本地验收矩阵完成，跨设备限制仍见报告。

增加知识时在 `knowledge/<kind>/<slug>/` 创建单元，登记 manifest 和全量索引，再向 `catalog/example-registry.json` 添加 HTML 入口。共享实现位于 `knowledge/shared/`，依赖版本与许可见 `libraries/`。直接重跑 `scripts/create-units.py` 可能覆盖人工修订的文章或验收状态。

原始文件保持只读。`reports/source-audit.json` 记录外部原始文件与本地快照 SHA-256。校验器比较二者，并核对 `catalog/build-batches.json` 中的授权批次。

## 历史交付与静态验收

第 11–20 条见[第二批验收](reports/phase-2-acceptance-report.md)和[网站审查](reports/website-audit/audit-report.md)。第 21–156 条的照片来源见 `reports/remaining-source-checks.json`。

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

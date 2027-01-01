# AGENT.md · UI Lab 能力说明与 Agent 自主执行指南

> **状态声明（请先阅读）**  
> **UI Lab 及其 macOS 桌面端目前仍处于活跃开发阶段，尚未完全完善。**  
> 核心链路（组件展厅、设计知识库、macOS 桌面工作台、隔离工作树抽卡、项目扫描、视觉评审、只读 MCP）已可本地运行，但仍存在以下已知边界：
> - 桌面端当前仅面向 **macOS** 本地源码构建与运行（未公证、不针对移动端适配），部分边界场景与长流程稳定性仍在持续打磨。
> - 组件库与设计知识库仍在持续扩充、去重与补齐真机实测证据，并非所有条目都具备同等深度的自动化验证。
> - AI 抽卡、源码迁移与视觉评审属于**辅助生成 + 门禁校验**工具，仍需审阅 Diff 并在真实浏览器中核对交互，不能替代最终人工确认。

---

## 一、仓库核心模块与作用

| 模块 / 目录 | 作用与核心能力 | 关键入口 |
| --- | --- | --- |
| **`desktop/`** | **macOS 原生桌面工作台（Electron + TypeScript + React）**。用原生 `WebContentsView` + CDP 预览本地 Vite / Next.js 项目；支持部件拾取、隔离 Git 工作树抽卡、手调参数、并排比较、双动效（普通 / 减弱动态）核验与可撤销事务写回；内置设计台、项目扫描、知识库与选用依据、独立视觉评审闭环、网页定格评论走查、设计版本树与部件组合、全局 `⌘K` 命令面板及深/浅/跟随系统外观。 | `desktop/README.md`、`desktop/src/main/`、`desktop/src/renderer/` |
| **`desktop/mcp/`** | **本机只读 MCP 服务**。在桌面端授权当前拾取对象后，通过 stdio 向外部 Agent（如 Codex / Claude / Orca）提供只读设计上下文、选用依据与合规组件参考，不开放公网端口。 | `desktop/mcp/stdio.mjs` |
| **`desktop/semantic/`** | **项目源码语义扫描模块**。解析宿主项目的组件定义、路由关联、设计变量与依赖分布，辅助判断复用与改动影响面。 | `desktop/semantic/model.mjs` |
| **`components/`** | **可运行组件库与旗舰复刻展厅**（当前登记 3,165 项）。包含统一 Design Tokens、多分类独立可运行示例（`demo.html` + `component.json`）及展厅检索页，供直接试用与参考迁移。 | `components/registry.json`、`components/tokens.css`、`components/index.html`、`components/flagship.html` |
| **`workbench/`** | **Web 版抽卡工作台与运行时内核**。包含预览控制、17 种可执行组件交互运行时、动作抽取、SDK 探测器和本地项目服务，桌面端与浏览器版共同复用其核心能力。 | `workbench/next/`、`workbench/sdk/`、`workbench/server/` |
| **`catalog/`、`knowledge/`、`demo-lab/`** | **设计知识库与决策依据**。收录 156 条前端设计规则（正例 / 反例 / 对照）、469 个可运行示例与结构化决策数据（组件、配方、资源与权限边界）。 | `catalog/knowledge-index.json`、`catalog/decision/`、`knowledge/` |
| **`.agents/skills/`** | **Agent 专属工作流技能包**。封装了艺术指导、设计宪法审查、视觉批评、自动迭代闭环、交互设计、动效复刻与案例写作规范。 | `.agents/skills/*/SKILL.md` |
| **`scripts/`、`docs/`** | **构建、校验与验收工具链**。提供组件注册表同步与校验、知识库校验、浏览器自动化实测以及桌面端打包与验收脚本。 | `scripts/`、`docs/desktop-architecture.md` |

---

## 二、Agent 如何自主调用本仓库执行任务

当用户让你借助本仓库完成前端设计、组件选型、交互优化或二次开发时，请按以下协议自主工作，而不是盲目猜测或凭空重写。

### 1. 先检索仓库资产，再加载对应 Skill

1. **查组件原型**：优先检索 `components/registry.json`（按分类、中英文名、关键词、来源筛选），定位具体目录 `components/<category>/<slug>/`，阅读其中的 `component.json`、`index.jsx`、`style.css` 与 `demo.html`。
2. **查设计规则与依据**：查阅 `catalog/knowledge-index.json` 与 `catalog/decision/`（`components.json`、`recipes.json`、`registry.json`），核对交互适用条件、排斥项与动效要求。
3. **按需加载技能规范**：根据任务目标先读取 `.agents/skills/` 下对应的 `SKILL.md`：
   - 方向定调与视觉规划：`ui-lab-art-direction`
   - 规则审查与交互检查：`ui-lab-design-review`、`ui-lab-interaction-design`
   - 看图评审与多轮迭代：`ui-lab-visual-critic`、`ui-lab-design-loop`
   - 复刻或优化动效：`workbench-motion`
   - 整理前端案例文章：`design-case-writing`

### 2. 三类常见任务的自主执行步骤

#### 场景 A：为用户的本地前端项目做 UI 优化或组件迁移
1. **先理解宿主**：读取宿主项目的框架、样式体系（CSS Variables / Tailwind / CSS Modules）、路由与目标组件源码，严禁破坏原有业务事件、表单语义与数据流。
2. **从本仓库选型**：在 `components/registry.json` 与 `catalog/decision/` 中找到最匹配的 1–3 个可运行实现，阅读源码并核对许可与依赖（优先零多余重依赖、可干净迁移的实现）。
3. **按宿主规范落地**：结合宿主配色、字体与布局比例进行改造，确保同时支持 `prefers-reduced-motion: reduce`、键盘焦点可达与合理对比度。
4. **真实运行验证**：启动宿主页面或桌面端，在桌面端/真实浏览器中检查布局溢出、控制台报错、交互状态切换与回归情况后再汇报。

#### 场景 B：运行、调试或二次开发 macOS 桌面端（`desktop/`）
在仓库根目录使用 Node.js 22.12+ 与 pnpm 执行：

```sh
# 1. 安装依赖
pnpm install --frozen-lockfile

# 2. 严格 TypeScript 与运行时检查（修改 desktop/ 后必跑）
pnpm --filter @ui-lab/desktop typecheck

# 3. 构建主进程、preload 与渲染层
pnpm --filter @ui-lab/desktop build

# 4. 打包本地 macOS 应用并校验证书签名
pnpm --filter @ui-lab/desktop pack:mac
codesign --verify "desktop/dist/UI Lab.app"

# 5. 打开本地桌面应用
open "desktop/dist/UI Lab.app"
```

- **接入只读 MCP**：若需要从外部 Agent 读取桌面端当前选区与设计依据，先在 `UI Lab.app` 中挂载项目、拾取目标，再在左侧栏「分析与评审 → 只读 MCP」中启用并复制当前会话配置（指向 `desktop/mcp/stdio.mjs`）。
- **验证修改**：修改桌面端 UI 或主进程后，务必用隔离 `--profile=<临时名称>` 启动验证，不要污染用户默认的 `workbench/.local/desktop/local` 配置目录。

#### 场景 C：向本仓库新增组件或维护展厅 / 知识库
1. 在 `components/<category>/<slug>/` 创建组件实现、独立 `demo.html` 和规范的 `component.json`（写明来源、许可与修改说明）。
2. 同步注册表并执行完整校验：

```sh
pnpm sync:components
pnpm validate:components
pnpm sync:components --check
```

3. 启动本地展厅并在真实浏览器中核对卡片预览、独立演示与控制台零报错：

```sh
pnpm workbench   # 固定端口 5783：http://127.0.0.1:5783/components/
# 或
pnpm dev         # 默认 Vite 端口
```

---

## 三、Agent 必须遵守的红线

1. **禁止虚报与夹具冒充**：严格区分「真实运行观测到的结果」与「代码静态推断」；未在真实浏览器或 Electron 中跑过的验证必须明确写明「未验证」。
2. **禁止破坏宿主与隐私边界**：不修改外部业务项目的数据/接口，不读取或上传 `.env`、密钥、Token、本机账号信息；`workbench/.local/` 与 `desktop/dist/` 等本机状态与构建产物禁止提交到 Git。
3. **变更最小化与可撤销**：改动前后保留清晰 Diff，优先小步提交；若改动影响多个工作区或公共契约（如 `desktop/src/shared/contracts.ts`），同步检查所有调用方并重跑 `typecheck`。
4. **不自动替用户做不可逆决策**：推送公开仓库、覆盖分支、写回宿主业务代码前，先确认范围、大文件限制与回滚路径。

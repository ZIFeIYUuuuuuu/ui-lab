# 开发与测试

## 环境与运行

使用 Node.js 24.9+、pnpm 10.34.9。从仓库根目录执行：

```sh
pnpm install
pnpm dev
pnpm agent doctor
```

Web 默认绑定 `127.0.0.1:3000`。端口冲突时可传入 `--port`。Web 和 CLI 也可以分别运行：

```sh
pnpm --filter @ui-lab/web dev --port 4196
pnpm --filter @ui-lab/local-agent dev doctor
pnpm --filter @ui-lab/local-agent build
pnpm --filter @ui-lab/local-agent start doctor
```

`doctor` 报告 Codex 是否在 PATH 中。Node.js 版本满足要求时，Codex 缺失作为诊断结果显示，CLI 仍正常退出。Web 的生产启动命令是 `pnpm start`，需要先运行 `pnpm build`。

## 验收顺序

```sh
pnpm install
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium --only-shell
pnpm test:e2e
```

- `pnpm typecheck` 校验各 workspace、测试和测试配置。
- `pnpm test` 运行 Vitest，包括 CLI、通用工具和基础 React 组件。
- `pnpm build` 构建 Web 与 Local Agent。
- `pnpm test:e2e` 启动构建好的 Web，在 Chromium 测试首页与模块导航、窄屏、主题、搜索、基础组件交互及临时项目扫描流程。E2E 使用端口 4317，可通过 `UI_LAB_E2E_PORT` 覆盖。

## UI 组件

从 `@ui-lab/ui/button` 等子路径导入组件。将 `@ui-lab/ui/styles.css` 导入 Tailwind CSS 入口，含浮层的组件与主题 token 保持在同一个文档中。在布局提供 `TooltipProvider`。在 Component Lab 中验证亮暗主题、焦点、禁用与错误状态，以及系统减少动态效果的偏好。

## 本机配对

在另一终端运行 `pnpm agent serve`，然后在 Web 的 Local Agent 页面输入终端生成的配对码。Agent 监听 `127.0.0.1:4318`。如果 Web 使用了其他端口，启动 Agent 时传入对应来源，例如 `pnpm agent serve --web-origin http://127.0.0.1:4196`。

在 Agent 终端输入 `pair` 重新生成配对码，输入 `revoke` 撤销浏览器会话，输入 `stop` 或按 Ctrl+C 停止。配对码有效期为两分钟，使用后立即作废。刷新浏览器会清除内存中的会话凭证，这时可在终端撤销旧会话，再生成新配对码。

## 验证 Codex App Server

运行 `pnpm agent codex-check` 检查安装版本、实际握手及只读会话。已登录时可运行 `pnpm agent codex-check --live`，以固定的合成项目计数执行一次真实模型回合。当前验证基线为 Codex CLI 0.169.1 和 macOS。模型回合依赖本机 Codex 的文件式登录与服务可达性。


## 验证项目扫描

配对后进入 Projects，输入含有 `package.json` 的绝对目录，授权后选择 Scan project。报告在当前标签页的配对会话中可用。断开连接、撤销授权或停止 Agent 会取消本次授权。绝对路径仅由浏览器提交给回环 Agent，项目列表使用目录末段展示。

正常测试使用自动创建的临时 Next.js 项目。验证真实模型回合时，使用有文件式登录的本机 Codex 执行：

```sh
UI_LAB_LIVE_CODEX=1 pnpm test tests/unit/project-live.test.ts
UI_LAB_LIVE_CODEX=1 pnpm test:e2e --grep 'inspects a real temporary project'
```

验收比较扫描前后的 Git 状态、提交历史、文件清单及 SHA-256。浏览器测试还验证撤销后旧会话访问返回 401。Codex 不可用时，Projects 会显示静态报告和独立的 Codex 错误状态。

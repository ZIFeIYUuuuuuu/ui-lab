# 架构

UI Lab 使用 pnpm monorepo，Web 与 Local Agent 各自有运行入口。

```text
apps/
  web/             Next.js 16 App Router 工作台
  local-agent/     本地 TypeScript CLI
packages/
  contracts/       跨应用共享的 TypeScript 类型
  ui/              Radix 交互组件和 CSS Variables
knowledge/
  sources/         设计文章及相关来源
  patterns/        设计原则与交互模式
  recipes/         可应用的设计配方
  component-libraries/  开源组件索引
docs/
tests/
  unit/
  e2e/
```

## 运行职责

- **Web** 使用 React 19、Tailwind CSS 4 和 Motion。工作区页面负责导航、状态展示和基础组件预览，主题偏好持久化在当前浏览器。
- **Local Agent** 当前提供 `--help` 和 `doctor`。后续由它管理授权目录访问、项目扫描和本地 Codex App Server 进程。
- **Contracts** 提供 `Project`、`Component`、`DesignRecipe`、`Variant`、`Experiment` 和 `AgentSession`。Web 和 CLI 通过类型导入共享会话状态。后续进程间消息接入时需要补充运行时校验。
- **UI** 通过 `@ui-lab/ui/<component>` 导出 React 组件，通过 `@ui-lab/ui/styles.css` 导出主题变量和 Tailwind 映射。命令菜单复用 cmdk 和 Radix Dialog 的筛选与焦点管理。

## 本地数据边界

P0 不启动 Codex、不读取项目内容、不传输诊断信息。诊断只读取 Node.js 运行时信息并检查 PATH 中是否有可执行文件。

后续的文件访问必须由用户授权具体目录。Local Agent 持有已授权的绝对路径，工作台可使用项目 ID 和组件相对路径描述对象。项目文件和 Codex 凭据不得上传至 UI Lab 服务器。接入传输层时应验证本机客户端身份、来源和目录范围，并在写入前由用户审阅和批准改动。

## Agent 配对传输

浏览器直接请求固定的回环 Agent 端口，Next.js 服务端不参与凭证传输。Agent 检查 TCP 对端地址、精确 Host 和启动时配置的 Web Origin。浏览器使用自定义客户端头触发预检，Agent 对端点方法和请求头实施严格 CORS。发现接口只返回协议版本与配对可用性，项目会话接口要求显式 Bearer 且不接受 Cookie。凭证和会话仅驻留内存。浏览器轮询会话，网络暂时不可达时保留凭证等待重连。主动断开或撤销会立即使旧凭证失效。

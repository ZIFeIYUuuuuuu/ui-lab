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

## Codex App Server

Local Agent 通过专用子进程的 stdio 使用 App Server 协议。方法和事件根据本机 Codex CLI 0.169.1 的 `codex app-server generate-ts --experimental` 产物核对。每次检查使用独立临时工作目录和 Codex 配置目录。Codex 核心进程可在本机使用现有文件式登录，凭据通过本机路径引用，项目线程的读取范围不包含该目录。

开始模型回合前，Agent 核验 App Server 返回的权限配置、只读沙盒、审批策略、工作区范围和线程持久化状态。项目分析采用静态扫描后的有限结构化证据，不把源码、文件名、绝对路径、配置值或凭据提供给模型。中断、超时和断开会终止子进程并清理临时目录，下一次分析重新建立会话。

参考 [App Server 协议](https://learn.chatgpt.com/docs/app-server) 和 [权限配置](https://learn.chatgpt.com/docs/permissions)。

## 目录授权与只读扫描

配对会话可授权一个绝对目录。Agent 规范化路径、固定目录身份，只向浏览器返回目录末段和项目 ID。扫描接口接受项目 ID，以会话保存的目录作为访问边界。断开、撤销和停止会取消运行中的扫描并清掉授权记录。

扫描器使用只读文件描述符和路径、真实路径及文件身份校验。跳过符号链接、多硬链接、凭据和构建产物，限制文件大小与扫描总量。TypeScript AST 提取静态路由及 React 结构，PostCSS 提取 CSS Variables。锁文件按存在性识别，直接依赖版本来自项目清单。扫描结果提供相对路径、SHA-256、来源和置信度。动态路由配置、跨文件类型推导和运行时分支可能无法静态解析，候选页面关联按静态引用图推断。

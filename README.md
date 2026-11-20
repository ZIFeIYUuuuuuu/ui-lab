# UI Lab

UI Lab 是面向前端项目的设计工作台。产品方向是通过本地 Codex 分析项目，结合设计知识与开源组件参考生成多个候选方案，让用户预览、比较，并批准要应用的改动。

P0 提供五个工作区入口、可交互的设计系统预览和 Local Agent 诊断 CLI。Web 当前显示 Local Agent 未连接，Codex App Server 与项目访问将在 P1 开始接入。

## 本地运行

需要 Node.js 24.9+ 和 pnpm 10.34.9。

```sh
pnpm install
pnpm dev
```

默认打开 http://127.0.0.1:3000。可用 `pnpm dev --port 4196` 覆盖端口。Component Lab 位于 `/component-lab`。按 Ctrl+K 或 ⌘K 可搜索工作区页面。

```sh
pnpm agent --help
pnpm agent doctor
```

`doctor` 检查本机 Node.js、平台和 PATH 中的 Codex 可执行文件。

## 工程文档

- [产品方向](docs/PRODUCT_DIRECTION.md)
- [架构](docs/ARCHITECTURE.md)
- [路线图](docs/ROADMAP.md)
- [开发与测试](docs/DEVELOPMENT.md)

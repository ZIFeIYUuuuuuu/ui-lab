# P2-5.2.4 GitHub 组件生态普查

第一批扩充将六个已有来源的 240 个已核验缺失入口全部接入，并新增 React Bits 与 Animate UI 的公开元数据。仓库发现、许可核验、目录采集与预览完成分别计数。

## 纳入的来源

- React Bits 固定公开导航，包括组件、动效、文字、背景和 Micro。按一个 ID 合并 JS、TS、CSS、Tailwind 变体。固定根许可证明确区分应用内使用与组件本身再分发。工具、音频和 Pro 资产另计。 [官方仓库](https://github.com/DavidHDev/react-bits) [固定许可](https://github.com/DavidHDev/react-bits/blob/701a8acc34f718b305d1ff0cc7d4700df0e1f1c9/LICENSE.md)
- Animate UI 固定 v2 React 原语及背景，合并多个 Base，范围外为 Vue、v1、图标集合与工具。官方 Sheet 指向 Dialog 配置，作为排除项保留。根与 React 包 LICENSE 均使用 Commons Clause；GitHub 的自动标签不能替代文件。 [官方 React 文档](https://animate-ui.com/docs/primitives/radix-ui/accordion) [固定 React 许可](https://github.com/imskyleen/animate-ui/blob/9873c628afdcdb030e74dc2930774a2aa473bd39/packages/react/LICENSE.md)

两库的正式目录为元数据。公开文档与固定树关联用于证明身份，采集器不下载它们的组件源码，也不返回其源文件列。显示的预览若有会以独立来源标注。

## 后续候选与排除

[候选目录](../knowledge/component-libraries/discovery/candidates.json)保存已取得的 GitHub 仓库活动、归档状态、GitHub 许可证识别和缺口。候选拥有官网或仓库元数据与完成全量核验是不同状态。

- Mantine Core 与 Mantine UI 的示例站分开审计。HeroUI 以当前官方仓库为主，NextUI 历史版本记录为同一生态的迁移关系。React Aria 与 React Spectrum 共享仓库，需区分原语、带视觉组件和工具；MUI 的 Core 与 MUI X 付费层必须分别核验。 [Mantine Core](https://mantine.dev/core/package/) [Mantine UI](https://github.com/mantinedev/ui.mantine.dev) [React Aria](https://react-spectrum.adobe.com/react-aria/)
- Aceternity 的免费公开目录可研究；All-Access 区块、模板及页面的独立商业授权使其排除在扩充范围外。公开目录仍缺固定版本与再分发证据。 [公开目录](https://ui.aceternity.com/components) [安装及授权范围](https://ui.aceternity.com/installation)
- Animata、Eldora UI、Kibo UI、Origin UI、Park UI 等已纳入候选队列。较大来源需要收紧到公开产品表面后做固定树普查，包含无法确认仓库元数据的项目。候选数据中的空值表示未核验。
- Magic UI Pro 与 Aceternity Pro 共两个商业来源范围排除。React Bits 和 Animate UI 作为 B 类参考来源保留。

## 可复跑采集

```sh
pnpm --filter @ui-lab/component-registry discover
pnpm --filter @ui-lab/component-registry ingest --incremental
```

增量模式保留同版本、同路径及同根许可摘要的旧证据，新增公开源代码重新校验发现阶段摘要和具体依赖。受限目录以公开导航和固定路径证明身份。可选 `--tree-cache=/path` 接受按来源命名的 GitHub 树 JSON。采集器拒绝截断、 SHA 不一致的树和符号链接。

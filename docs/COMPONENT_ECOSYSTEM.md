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

## P2-5.2.4 最终覆盖

完成固定版本全面目录审计并接入 8 个 GitHub 仓库，其中 2 个新来源采用元数据模式。另保留 22 个候选，排除 2 个独立商业范围。官方覆盖的分母是审计范围内通过核验的公开目录。组件、演示、不同 Base、商业子产品和素材按各自范围统计。

| 来源 | 官方核验 | 发现 | 登记 | 官方覆盖 | 可读源码 | 仅元数据 | 站内预览 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| shadcn/ui | 63 | 67 | 63 | 100% | 38 | 25 | 13 |
| Radix UI | 30 | 59 | 30 | 100% | 30 | 0 | 6 |
| Base UI | 37 | 37 | 37 | 100% | 37 | 0 | 22 |
| Magic UI | 75 | 79 | 75 | 100% | 65 | 10 | 9 |
| Motion Primitives | 33 | 34 | 33 | 100% | 28 | 5 | 4 |
| Cult UI | 129 | 134 | 129 | 100% | 88 | 41 | 3 |
| React Bits | 219 | 219 | 219 | 100% | 0 | 219 | 0 |
| Animate UI | 84 | 85 | 84 | 100% | 0 | 84 | 1 |
| 合计 | 670 | 714 | 670 | 100% | 286 | 384 | 58 |

新增 543 条记录，原 127 个 ID 和审计内容均保留。670 个 ID 去重。组件层为 A 类 MIT 367、B 类 Commons Clause 303。C 类在库层有 Magic UI 一个，免费部分仍按 A 类文件计。登记组件中 D 类付费和 E 类许可未知均为 0。外部 Pro 商业目录的实际组件总数未核定。81 条 MIT 记录因依赖、素材或其他限制仅提供元数据。

各主要分类为操作 45、卡片 22、浮层 31、表单 57、布局 22、反馈 19、数据展示 178、导航 32、滚动与手势 26、动效 54、文字 79、背景特效 105。按不重叠主类口径，动效 54、视觉 184（文字与背景）、基础及产品界面 432。新目录的初始标签按公开分类和组件名称派生，未将这些标签视为浏览器交互验收。

58 个站内预览为 3 个官方源码、50 个上游适配、5 个独立复刻。另有 1 个原创 Drawer。Level 2 为 16，Level 3 为 8。612 个 Level 0 中，233 个已有许可源码，379 个待公开交互复核或独立实现。市场候选和未核验的 Pro 目录不进入分母。

## 工程与浏览器验收

类型检查、生产构建、Registry 增量一致性、授权与去重断言通过。Vitest 通过 108 项，12 项按环境跳过。完整 Chromium 回归通过 36 项，1 项需登录 Codex 的可选测试跳过。Chromium 在 375 px 逐项打开全部 58 个站内预览，并验证本期新增真实控件、源码受限、来源工作台与搜索分页。生产站的 `/components` 和 `/libraries` 均响应 HTTP 200。

| Chromium 1440 × 960 | 展厅用例单独运行 | 完整回归，双 worker |
| --- | ---: | ---: |
| 首批 64 张卡片进入 DOM | 635 ms | 809 ms |
| 首个实时预览可见 | 1.02 s | 2.49 s |
| 依次访问 21 个代表预览 | 6.47 s | 13.44 s |
| 首屏 iframe | 6 | 6 |
| 滚动过程 iframe 峰值 | 12 | 12 |
| 首屏同时运行动画类型为 AUTO 的预览 | 2 | 2 |
| 结束采样时运行的浏览器动画 | 3 | 3 |
| 主页面长任务 | 0 | 5 |
| 离开展厅后 iframe | 0 | 0 |

这两列为单次本机采样。上一阶段单跑首个预览为 1.22 s，iframe 峰值为 11。当前浏览器首屏只渲染 64 张结果卡，API 仍返回 670 条目录记录。若要复现，运行 `pnpm test:e2e tests/e2e/inline-showcase.spec.ts -g '670 Registry entries' --workers=1`。

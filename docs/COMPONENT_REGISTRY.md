# P2-1 组件注册表

Registry 通过六个来源适配器选择官方公开组件，在固定的 GitHub 提交中核验文件，使用 TypeScript AST 提取导出、可确认的 Props 和 Variant，以及可识别的依赖。能力、视觉和交互标签来自组件实现与官方说明。标签采用可扩展字符串。未能确认的 Props、Variant 或版本记录为 `null`。

元数据和授权证据位于 [registry.json](../knowledge/component-libraries/registry.json)。查询在本地运行。源码读取按固定提交请求原始文件，并校验 SHA-256。结果包含原样的源码和许可证文件，供调用方保留相关告示。

| 库 | 上游公开授权依据 | 已索引 | 可读源码 |
| --- | --- | ---: | ---: |
| shadcn/ui | [固定提交的 MIT 许可证](https://github.com/shadcn-ui/ui/blob/f50887ae68d0fdcbfbe86b57be08af94a4c88a68/LICENSE.md) | 4 | 3 |
| Radix UI | [固定提交的 MIT 许可证](https://github.com/radix-ui/primitives/blob/eb3a2b7091293e27df8f9ba906632d8daa3d81a3/LICENSE) | 3 | 3 |
| Base UI | [固定提交的 MIT 许可证](https://github.com/mui/base-ui/blob/35fb3007e948750601045d5b88404f5f49646b61/LICENSE) | 3 | 3 |
| Magic UI | [公开 Registry 的 MIT 许可证](https://github.com/magicuidesign/magicui/blob/b0b2e4974b1b68cd5278277c6837a27736e20c3a/LICENSE.md) · [独立 Pro 入口](https://pro.magicui.design/docs/installation) | 3 | 3 |
| Motion Primitives | [固定提交的 LICENCE.md](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/LICENCE.md) | 3 | 3 |
| Cult UI | [固定提交的 MIT 许可证](https://github.com/nolly-studio/cult-ui/blob/d71b1428b811c2779d46ea41b7ef8c9f9c9991c2/LICENSE.md) | 3 | 3 |

## 许可证审计

- 每条记录独立检查源码头部、SPDX 声明、祖先目录的许可证与告示、可用的包清单、素材引用和直接依赖。记录保留固定证据链接及核验时间。
- 当前可读取的是经核验的 MIT、Apache-2.0、BSD-2-Clause 或 BSD-3-Clause 源文件。GPL 或 AGPL、Commons Clause、商业、定制、未知及额外约束均走元数据与官方文档。Magic UI 的库状态是 `OPEN_CORE_PAID_EXTENSIONS`，当前索引只覆盖公开组件。
- shadcn/ui 的 Dialog 在固定提交中引用了无法解析的 `@/app/(create)/components/icon-placeholder`，因此仅提供组件索引和 [官方文档](https://ui.shadcn.com/docs/components/radix/dialog)。
- npm 证据记录所读取元数据的实际版本。源码读取只返回已核验的组件文件及许可告示，依赖安装和依赖源码分发需要单独处理。快照只保存元数据、内容哈希与证据链接。

## 使用与复验

```sh
pnpm --filter @ui-lab/component-registry registry search Card
pnpm --filter @ui-lab/component-registry registry search --capability mouse-tracking
pnpm --filter @ui-lab/component-registry registry get shadcn-ui/button
pnpm --filter @ui-lab/component-registry registry source radix-ui/dialog
pnpm --filter @ui-lab/component-registry registry source shadcn-ui/dialog
UI_LAB_LIVE_REGISTRY=1 pnpm test tests/unit/component-registry.test.ts
```

运行 `pnpm --filter @ui-lab/component-registry ingest` 可重新采集固定提交的数据。添加 `--check` 会核验快照内容，忽略采集时间差异。npm 元数据变化需要重新审核并更新快照。GitHub 公共 API 额度不足时可在本机通过 `GITHUB_TOKEN` 授权读取公共 API。令牌仅用于 GitHub API 请求头。快照在采集成功后原子替换。

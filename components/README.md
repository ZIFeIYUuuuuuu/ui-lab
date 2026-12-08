# UI Lab 组件库（Curated Component Registry）

这里不是重造一套全家桶 UI 框架，而是按**品类货架**组织的可复用、可验收、可迁移的高质量组件 Registry：
- **开源轻量库**：优先基于无样式原语或单功能专精库直接封装，统一接入 [tokens.css](tokens.css)。
- **闭源 / 重型库 / 高审美创意交互**：借鉴其交互机制、布局结构与物理/光学参数（例如 [dinggao.design/library](https://dinggao.design/library) 风格的 WebGL2/Canvas2D 液态玻璃与微交互），使用复刻 Skill 输出零依赖或极轻依赖的纯净源码。

## 5 大板块 · 27 个标准品类

完整机器可读定义见 [categories.json](categories.json)：

| 板块 | 包含品类 |
| --- | --- |
| **一、基础交互控件（7）** | `button`、`tabs`、`input`、`select`、`toggle`、`slider`、`badge-avatar` |
| **二、浮层、反馈与导航（7）** | `drawer`、`dialog`、`toast`、`popover-menu`、`tooltip`、`command`、`navigation` |
| **三、内容展示与业务区块（6）** | `card`、`gallery`、`toolbar`、`data-list`、`empty-loading`、`hero` |
| **四、交互动效与过渡机制（3）** | `shared-transition`、`gesture-physics`、`scroll-reveal` |
| **五、审美、材质与创意微交互（4）** | `liquid-glass`、`cursor-pointer`、`generative-canvas`、`signature-micro` |

## 依赖红线

1. **禁止引入重型全家桶运行时**：`antd`、`@mui/*`、`@mantine/*`、`@ionic/*` 等不得进入本组件库源码依赖（如需借鉴其中某组件，必须复刻为纯净源码）。
2. **允许的轻量依赖**：无样式原语与单功能专精库（如 `@radix-ui/*`、`react-aria-components`、`@floating-ui/react`、`motion`、`cmdk`、`sonner`、`embla-carousel-react`、`@dnd-kit/*`、`@tanstack/*`），或零依赖 `vanilla-webgl2` / `vanilla-canvas2d` / `vanilla-css`。
3. **统一 Token**：所有颜色、圆角、字号、间距、阴影与动效曲线优先使用 `components/tokens.css` 中的 `--ui-*` 变量，便于后续跨项目迁移和主题联动。

## 目录与登记规范

每个组件放在 `components/<category>/<slug>/` 下：

```text
components/
  categories.json          # 5 板块 / 27 品类定义
  registry.json            # 全量组件索引
  tokens.css               # 统一 Design Tokens
  <category>/
    <slug>/
      component.json       # 符合 schemas/component-item.schema.json 的清单
      index.jsx (或 .js)   # 可直接复用的纯净组件源码
      styles.css           # 可选独立样式（使用 --ui-* 变量）
      demo.html            # 独立可运行验收页
```

登记步骤：
1. 在 `components/<category>/<slug>/` 完成源码、`demo.html` 和 `component.json`。
2. 在 `component.json` 中填写 `knowledgeRefs.rules`（关联 `catalog/knowledge-index.json`）与 `knowledgeRefs.motionTerms`（关联 `workbench/terms/index.json`），以及明确的 `acceptance.checks`。
3. 将条目引用加入 `components/registry.json` 的 `items` 数组。
4. 运行 `pnpm validate:components` 校验结构、品类、依赖红线与知识库引用。

## 选品与命名铁律

- 禁止凭空编造无出处的伪艺术 Demo，包括黑白同心圆、抽象条纹版画、FORM STUDIES 和 PLATE 01。
- 每个入库组件必须对应明确的成熟开源库或真实优秀产品交互，并在组件清单中记录参考来源。
- component.json 的 zhName 必须是直白的组件名，禁止使用「工作日志」「新建项目」「馆藏预览」等虚构的演示场景标题。

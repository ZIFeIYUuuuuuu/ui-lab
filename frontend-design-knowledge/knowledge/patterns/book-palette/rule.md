# 中性与品牌色阶

按用途选浅深端点，补必要的中间色阶并统一色温。

## 适用情境与理由

核对 color-system、design-system 的视觉分组及表面关系。

按用途选浅深端点，补必要的中间色阶并统一色温。

## 实现与取舍

**MUST**　按用途选浅深端点，补必要的中间色阶并统一色温。

**SHOULD**　将中性、主色和错误分别绑定到背景、边界、文字，按角色检查色阶。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

跨角色混用色阶，同样的红色或绿色无法持续表示同一种状态。

色阶数按需求及主题调节，勿用纯数学替代复核。

## 操作与参数

本地工程示例：切换色板角色并检查实际控件。将中性、主色和错误分别绑定到背景、边界、文字，按角色检查色阶。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 角色　中性 / 主色 / 错误

## 可运行实例

- [pattern/book-palette/recommended](examples/recommended/index.html)　将中性、主色和错误分别绑定到背景、边界、文字，按角色检查色阶。
- [pattern/book-palette/avoid](examples/avoid/index.html)　跨角色混用色阶，同样的红色或绿色无法持续表示同一种状态。
- [pattern/book-palette/comparison](examples/comparison/index.html)　切换色板角色并检查实际控件

## 复验

1. 打开推荐案例，切换色板角色并检查实际控件。
2. 在反例上重复相同操作，检查是否出现以下现象：跨角色混用色阶，同样的红色或绿色无法持续表示同一种状态。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-color-scale

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--book-palette/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 123 · local-book:refactoring-ui-book#page=136
- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 124 · local-book:refactoring-ui-book#page=137
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154

[原始记录与字段证据](references/sources.json)

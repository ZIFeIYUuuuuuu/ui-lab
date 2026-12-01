# 选择能解释色相、饱和度和明度的表示

HSL 适合表达变体调节，但相等 L 未必等感知亮度。

## 适用情境与理由

色彩系统编辑和渐变调节

按维度调整比比较无关联的 Hex 数字更容易讨论。

## 实现与取舍

**MUST**　HSL 适合表达变体调节，但相等 L 未必等感知亮度。

**SHOULD**　角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。

别把历史浏览器描述用作现在的色彩能力清单

## 操作与参数

本地工程示例：改变主色并测量实际文字对比。角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 色相 150°　0–360，步长 1，初值 150

## 可运行实例

- [principle/book-hsl-control/recommended](examples/recommended/index.html)　角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。
- [principle/book-hsl-control/avoid](examples/avoid/index.html)　将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。
- [principle/book-hsl-control/comparison](examples/comparison/index.html)　改变主色并测量实际文字对比

## 复验

1. 打开推荐案例，改变主色并测量实际文字对比。
2. 在反例上重复相同操作，检查是否出现以下现象：将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-hsl-control/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 摒弃十六进制，采用 HSL · 印刷页 119 · local-book:refactoring-ui-book#page=132
- Adam Wathan & Steve Schoger · 摒弃十六进制，采用 HSL · 印刷页 120 · local-book:refactoring-ui-book#page=133

[原始记录与字段证据](references/sources.json)

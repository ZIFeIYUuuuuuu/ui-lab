# 用真实角色锚定色阶

先定基色和两端；中性阶从深文字和浅背景出发，再补中间，最后在 UI 中校正。

## 适用情境与理由

设计 token、主题系统

集中定义可避免临时明暗计算造成大量近似颜色。

## 实现与取舍

**MUST**　先定基色和两端；中性阶从深文字和浅背景出发，再补中间，最后在 UI 中校正。

**SHOULD**　角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。

不要把均匀数学间隔当作视觉校准

## 操作与参数

本地工程示例：改变主色并测量实际文字对比。角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 色相 150°　0–360，步长 1，初值 150

## 可运行实例

- [principle/book-predefine-shades/recommended](examples/recommended/index.html)　角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。
- [principle/book-predefine-shades/avoid](examples/avoid/index.html)　将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。
- [principle/book-predefine-shades/comparison](examples/comparison/index.html)　改变主色并测量实际文字对比

## 复验

1. 打开推荐案例，改变主色并测量实际文字对比。
2. 在反例上重复相同操作，检查是否出现以下现象：将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-color-scale

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-predefine-shades/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144

[原始记录与字段证据](references/sources.json)

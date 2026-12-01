# 真实界面文字对比

按 WCAG 2.2 AA 的适用文本定义检查实际前景和背景；普通字参考 4.5:1，大字参考 3:1。

## 适用情境与理由

color-system typography image-card empty-state

按 WCAG 2.2 AA 的适用文本定义检查实际前景和背景；普通字参考 4.5:1，大字参考 3:1。

## 实现与取舍

**MUST**　按 WCAG 2.2 AA 的适用文本定义检查实际前景和背景；普通字参考 4.5:1，大字参考 3:1。

**SHOULD**　角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。

照片逐处检查文字区域；文本对比测试不能代替完整无障碍验收。

## 操作与参数

本地工程示例：改变主色并测量实际文字对比。角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 色相 150°　0–360，步长 1，初值 150

## 可运行实例

- [quality-rule/book-theme-contrast/recommended](examples/recommended/index.html)　角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。
- [quality-rule/book-theme-contrast/avoid](examples/avoid/index.html)　将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。
- [quality-rule/book-theme-contrast/comparison](examples/comparison/index.html)　改变主色并测量实际文字对比

## 复验

1. 打开推荐案例，改变主色并测量实际文字对比。
2. 在反例上重复相同操作，检查是否出现以下现象：将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-button-hierarchy、recipe/book-input-inset、recipe/book-type-hierarchy、recipe/book-color-scale、recipe/book-image-contrast、recipe/book-empty-state

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/quality-rule--book-theme-contrast/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)

适用判据见 [W3C 对 WCAG 2.2 文本对比的说明](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)。本地读数针对示例中实色文字和不透明背景。

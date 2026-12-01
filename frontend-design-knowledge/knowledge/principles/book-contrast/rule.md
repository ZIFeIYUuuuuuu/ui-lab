# 保证实际前景背景对比

彩色弱提示可尝试浅底深字，保留色彩又满足可读性。

## 适用情境与理由

警报、标签和辅助信息

深色底上的浅字有时会把辅助控件提得过重。

## 实现与取舍

**MUST**　彩色弱提示可尝试浅底深字，保留色彩又满足可读性。

**SHOULD**　角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。

执行时按 WCAG 尺寸及字重定义，勿把译文约 18px 当精确分界

## 操作与参数

本地工程示例：改变主色并测量实际文字对比。角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 色相 150°　0–360，步长 1，初值 150

## 可运行实例

- [principle/book-contrast/recommended](examples/recommended/index.html)　角色色从同一色相构成；把浏览器实际渲染的前景和底色换算为相对亮度后比较。
- [principle/book-contrast/avoid](examples/avoid/index.html)　将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。
- [principle/book-contrast/comparison](examples/comparison/index.html)　改变主色并测量实际文字对比

## 复验

1. 打开推荐案例，改变主色并测量实际文字对比。
2. 在反例上重复相同操作，检查是否出现以下现象：将中间色阶直接用于正文，改变色相时读数可能低于普通文字要求。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-color-scale、recipe/book-image-contrast

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-contrast/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156

[原始记录与字段证据](references/sources.json)

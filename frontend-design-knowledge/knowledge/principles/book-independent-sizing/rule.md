# 分别调整组件文字与内距

标题和正文、按钮内距与字号可独立调整，不强求固定倍数。

## 适用情境与理由

响应式组件、多尺寸变体

整体等比缩放会造成小按钮过紧、大按钮过松。

## 实现与取舍

**MUST**　标题和正文、按钮内距与字号可独立调整，不强求固定倍数。

**SHOULD**　字号和内距可以独立调整，在维持阅读尺寸时扩大可点击区域。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

按固定比例放大字号与内距，小字无法保留宽裕的点击面积。

有本来就需等比例的图形或媒体

## 操作与参数

本地工程示例：分别调整字号与点击内距。字号和内距可以独立调整，在维持阅读尺寸时扩大可点击区域。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 字号　12–24，步长 1，初值 15
- 内距　2–24，步长 1，初值 12

## 可运行实例

- [principle/book-independent-sizing/recommended](examples/recommended/index.html)　字号和内距可以独立调整，在维持阅读尺寸时扩大可点击区域。
- [principle/book-independent-sizing/avoid](examples/avoid/index.html)　按固定比例放大字号与内距，小字无法保留宽裕的点击面积。
- [principle/book-independent-sizing/comparison](examples/comparison/index.html)　分别调整字号与点击内距

## 复验

1. 打开推荐案例，分别调整字号与点击内距。
2. 在反例上重复相同操作，检查是否出现以下现象：按固定比例放大字号与内距，小字无法保留宽裕的点击面积。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-card-spacing-depth

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-independent-sizing/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91

[原始记录与字段证据](references/sources.json)

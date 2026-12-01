# 用面积和对比度平衡视觉重量

对重图标减对比，太浅的细边可适当增宽而非一律加深。

## 适用情境与理由

实心图标、分隔与细线

面积和色差都作用于显著性。

## 实现与取舍

**MUST**　对重图标减对比，太浅的细边可适当增宽而非一律加深。

**SHOULD**　面积较大的实心图标使用较轻色值，让标题保留阅读优先级。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

实心图标与标题同样浓重，扩大图标后更抢眼。

功能性图标或边界仍需可辨识

## 操作与参数

本地工程示例：比较图标与正文的重量。面积较大的实心图标使用较轻色值，让标题保留阅读优先级。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 图标尺寸　16–60，步长 1，初值 30

## 可运行实例

- [principle/book-weight-contrast/recommended](examples/recommended/index.html)　面积较大的实心图标使用较轻色值，让标题保留阅读优先级。
- [principle/book-weight-contrast/avoid](examples/avoid/index.html)　实心图标与标题同样浓重，扩大图标后更抢眼。
- [principle/book-weight-contrast/comparison](examples/comparison/index.html)　比较图标与正文的重量

## 复验

1. 打开推荐案例，比较图标与正文的重量。
2. 在反例上重复相同操作，检查是否出现以下现象：实心图标与标题同样浓重，扩大图标后更抢眼。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-button-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-weight-contrast/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 平衡重量和对比度 · 印刷页 48 · local-book:refactoring-ui-book#page=54
- Adam Wathan & Steve Schoger · 平衡重量和对比度 · 印刷页 51 · local-book:refactoring-ui-book#page=57

[原始记录与字段证据](references/sources.json)

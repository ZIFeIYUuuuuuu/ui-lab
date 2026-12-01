# 并排混字号优先看文字基线

卡片标题和文字操作齐到感知上的字基线。

## 适用情境与理由

同一行的多字号文本

对齐字号盒子中心可能使字面起伏。

## 实现与取舍

**MUST**　卡片标题和文字操作齐到感知上的字基线。

**SHOULD**　将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

混用上下居中、密集行高、过宽行长和平均字距。

图标或多行标签可能需要单独校准

## 操作与参数

本地工程示例：改变阅读宽度与字号。将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 阅读字号 16px　13–26，步长 1，初值 16

## 可运行实例

- [principle/book-baseline/recommended](examples/recommended/index.html)　将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。
- [principle/book-baseline/avoid](examples/avoid/index.html)　混用上下居中、密集行高、过宽行长和平均字距。
- [principle/book-baseline/comparison](examples/comparison/index.html)　改变阅读宽度与字号

## 复验

1. 打开推荐案例，改变阅读宽度与字号。
2. 在反例上重复相同操作，检查是否出现以下现象：混用上下居中、密集行高、过宽行长和平均字距。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-card-spacing-depth、recipe/book-type-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-baseline/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 102 · local-book:refactoring-ui-book#page=114
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 103 · local-book:refactoring-ui-book#page=115
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 104 · local-book:refactoring-ui-book#page=116

[原始记录与字段证据](references/sources.json)

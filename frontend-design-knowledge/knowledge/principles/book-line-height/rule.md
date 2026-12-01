# 以字号和行宽共同决定行高

正文较小或行较长时留出更多行间距；多行大标题常可收紧。

## 适用情境与理由

标题、辅助文案与连续正文

视线跨行时要能找到准确的下一行。

## 实现与取舍

**MUST**　正文较小或行较长时留出更多行间距；多行大标题常可收紧。

**SHOULD**　将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

混用上下居中、密集行高、过宽行长和平均字距。

混排字形、缩放和截断需实际验证

## 操作与参数

本地工程示例：改变阅读宽度与字号。将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 阅读字号 16px　13–26，步长 1，初值 16

## 可运行实例

- [principle/book-line-height/recommended](examples/recommended/index.html)　将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。
- [principle/book-line-height/avoid](examples/avoid/index.html)　混用上下居中、密集行高、过宽行长和平均字距。
- [principle/book-line-height/comparison](examples/comparison/index.html)　改变阅读宽度与字号

## 复验

1. 打开推荐案例，改变阅读宽度与字号。
2. 在反例上重复相同操作，检查是否出现以下现象：混用上下居中、密集行高、过宽行长和平均字距。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-type-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-line-height/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 105 · local-book:refactoring-ui-book#page=117
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 106 · local-book:refactoring-ui-book#page=119

[原始记录与字段证据](references/sources.json)

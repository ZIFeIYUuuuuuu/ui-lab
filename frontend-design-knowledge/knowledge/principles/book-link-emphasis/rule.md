# 按语境决定链接强调程度

正文里的链接明确可辨，链接密集 UI 可以用字重、较深前景或定位线索来控制重量。

## 适用情境与理由

导航和正文链接共存

若每个链接都高度突出，动作层级会丢失。

## 实现与取舍

**MUST**　正文里的链接明确可辨，链接密集 UI 可以用字重、较深前景或定位线索来控制重量。

**SHOULD**　将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

混用上下居中、密集行高、过宽行长和平均字距。

不能要求 hover 才能识别关键链接，需保留键盘焦点

## 操作与参数

本地工程示例：改变阅读宽度与字号。将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 阅读字号 16px　13–26，步长 1，初值 16

## 可运行实例

- [principle/book-link-emphasis/recommended](examples/recommended/index.html)　将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。
- [principle/book-link-emphasis/avoid](examples/avoid/index.html)　混用上下居中、密集行高、过宽行长和平均字距。
- [principle/book-link-emphasis/comparison](examples/comparison/index.html)　改变阅读宽度与字号

## 复验

1. 打开推荐案例，改变阅读宽度与字号。
2. 在反例上重复相同操作，检查是否出现以下现象：混用上下居中、密集行高、过宽行长和平均字距。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-navigation-emphasis

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-link-emphasis/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 并非每个链接都需要颜色 · 印刷页 109 · local-book:refactoring-ui-book#page=122

[原始记录与字段证据](references/sources.json)

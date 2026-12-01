# 独立选择 HTML 语义与视觉样式

保留正确的标题和文档层级，按实际重要性设置标题样式。

## 适用情境与理由

多个区块和辅助分组标题

语义元素默认字号不能替代页面注意力设计。

## 实现与取舍

**MUST**　保留正确的标题和文档层级，按实际重要性设置标题样式。

**SHOULD**　视觉字号可以按需要调整，真实章节始终保留标题语义。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

只用加粗段落模拟标题，按标题浏览时该章节消失。

视觉调整不能改变辅助技术获得的结构

## 操作与参数

本地工程示例：调整副标题视觉重量。视觉字号可以按需要调整，真实章节始终保留标题语义。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 标题字号　14–28，步长 1，初值 18

## 可运行实例

- [principle/book-semantic-structure/recommended](examples/recommended/index.html)　视觉字号可以按需要调整，真实章节始终保留标题语义。
- [principle/book-semantic-structure/avoid](examples/avoid/index.html)　只用加粗段落模拟标题，按标题浏览时该章节消失。
- [principle/book-semantic-structure/comparison](examples/comparison/index.html)　调整副标题视觉重量

## 复验

1. 打开推荐案例，调整副标题视觉重量。
2. 在反例上重复相同操作，检查是否出现以下现象：只用加粗段落模拟标题，按标题浏览时该章节消失。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-semantic-structure/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 将视觉层次结构与文件层次结构分开 · 印刷页 46 · local-book:refactoring-ui-book#page=52
- Adam Wathan & Steve Schoger · 将视觉层次结构与文件层次结构分开 · 印刷页 47 · local-book:refactoring-ui-book#page=53

[原始记录与字段证据](references/sources.json)

# 同时调节字号、字重与对比度

卡片标题不够醒目时，字号一味往上调，结果正文被挤到折行，辅助文字还是在抢注意力。

## 迁移前先弄清它解决什么

把字号、粗细和前景背景对比看成三根不同的调节杆。先从可读字号出发，把强度分给最需要的角色。用同样的文字长度比较单独修改字重、对比和字号的效果。

## 适用边界

辅助文字仍须可读。

## 打开对应实例

输入或选择文字角色，查看该角色在内容中实际使用的字号和字重。

- [`principle/book-size-weight/recommended`](examples/recommended/index.html)。输入或选择文字角色，查看该角色在内容中实际使用的字号和字重。
- [`principle/book-size-weight/avoid`](examples/avoid/index.html)。所有角色共用字号和字重。
- [`principle/book-size-weight/comparison`](examples/comparison/index.html)。输入或选择文字角色，查看该角色在内容中实际使用的字号和字重。 对照观察：所有角色共用字号和字重。

## 把验收条件带回业务

分开大小、粗细与对比三个因素做可控制实验。

## 相关规则与源码

[Typography 层级](#/knowledge/recipe/book-type-hierarchy) · [操作的视觉层级](#/knowledge/principle/action-hierarchy) · [按任务重要性安排显著性](#/knowledge/principle/book-importance) · [从弱化竞争元素入手](#/knowledge/principle/book-deemphasis) · [按当前任务安排操作样式](#/knowledge/principle/book-action-semantics) · [主次视觉层级](#/knowledge/pattern/book-hierarchy) · [主要操作辨识](#/knowledge/quality-rule/book-action-weight) · [Button 视觉主次](#/knowledge/recipe/book-button-hierarchy)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Hierarchy](../../shared/quality-book/Hierarchy.jsx)

## 来源

- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37

[原始记录与字段证据](references/sources.json)

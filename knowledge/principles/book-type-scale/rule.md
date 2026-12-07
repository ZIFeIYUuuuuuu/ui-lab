# 为文字角色手选字号尺度

一个页面从 11 到 28 像素用了十几个字号，每个看上去都合理，角色却很难逐一对应。

## 迁移前先弄清它解决什么

先找出标题、正文、元信息等角色，再按内容和媒介给它们有限档位。检查中文长标题和多行说明，确保层级主要由角色维持，而不是偶然的字号差。

## 适用边界

保留用户字体缩放，勿将示例像素设为无条件规定。

## 试出两种做法的差别

打开排印角色树，从正文改选章节标题，查看选中角色实际赋予样张的字号。

- [`principle/book-type-scale/recommended`](examples/recommended/index.html)。打开排印角色树，从正文改选章节标题，查看选中角色实际赋予样张的字号。
- [`principle/book-type-scale/avoid`](examples/avoid/index.html)。不同语义角色都使用 18px。
- [`principle/book-type-scale/comparison`](examples/comparison/index.html)。打开排印角色树，从正文改选章节标题，查看选中角色实际赋予样张的字号。 对照观察：不同语义角色都使用 18px。

## 这次在页面上核对什么

按角色挑选有限字号组合，避免让同一滑块缩放所有文字。

## 相关规则与源码

[Typography 层级](#/knowledge/recipe/book-type-hierarchy) · [按主要使用尺度挑字体](#/knowledge/principle/book-choose-fonts) · [按阅读体验限制段落长度](#/knowledge/principle/book-line-length) · [并排混字号优先看文字基线](#/knowledge/principle/book-baseline) · [以字号和行宽共同决定行高](#/knowledge/principle/book-line-height) · [按语境决定链接强调程度](#/knowledge/principle/book-link-emphasis) · [文字基线与可读宽度](#/knowledge/pattern/book-baseline) · [文本宽度与基线](#/knowledge/quality-rule/book-text-rhythm)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Typography](../../shared/quality-book/Typography.jsx)

## 来源

- Adam Wathan & Steve Schoger · 建立类型标度 · 印刷页 88 · local-book:refactoring-ui-book#page=97
- Adam Wathan & Steve Schoger · 建立类型标度 · 印刷页 93 · local-book:refactoring-ui-book#page=102

[原始记录与字段证据](references/sources.json)

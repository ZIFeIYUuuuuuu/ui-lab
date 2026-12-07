# 文字基线与可读宽度

详情页标题旁的状态错了一条水平线，正文又铺满整个面板，扫完一行就得折回很远。

## 模式如何工作

对齐并排文字的字形基线，为正文独立限宽。两件事要分别看：对齐由同一行里的文字决定，正文宽度由阅读任务与实际语言决定。

## 适用边界

混排、多行及不同文字系统要另行校准。

## 在样例中找这条线索

逐段调整日期字段，再展开长说明，核对首行对齐和换行。

- [`pattern/book-baseline/recommended`](examples/recommended/index.html)。逐段调整日期字段，再展开长说明，核对首行对齐和换行。
- [`pattern/book-baseline/avoid`](examples/avoid/index.html)。并排元素对齐中心且无法灵活换行。
- [`pattern/book-baseline/comparison`](examples/comparison/index.html)。逐段调整日期字段，再展开长说明，核对首行对齐和换行。 对照观察：并排元素对齐中心且无法灵活换行。

## 迁移后的复验

长行阅读和行内基线要作为两个检查分别观察。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Typography 层级](#/knowledge/recipe/book-type-hierarchy) · [为文字角色手选字号尺度](#/knowledge/principle/book-type-scale) · [按主要使用尺度挑字体](#/knowledge/principle/book-choose-fonts) · [按阅读体验限制段落长度](#/knowledge/principle/book-line-length) · [并排混字号优先看文字基线](#/knowledge/principle/book-baseline) · [以字号和行宽共同决定行高](#/knowledge/principle/book-line-height) · [按语境决定链接强调程度](#/knowledge/principle/book-link-emphasis)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Typography](../../shared/quality-book/Typography.jsx)

## 来源

- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 102 · local-book:refactoring-ui-book#page=114
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 103 · local-book:refactoring-ui-book#page=115
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 104 · local-book:refactoring-ui-book#page=116
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 105 · local-book:refactoring-ui-book#page=117
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 106 · local-book:refactoring-ui-book#page=119

[原始记录与字段证据](references/sources.json)

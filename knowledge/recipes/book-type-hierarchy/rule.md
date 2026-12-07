# Typography 层级

内容管理页有标题、正文和辅助时间，每一种在不同屏宽各自缩放后，标题和元信息显得一样重要。

## 把规则落到组件

按角色维护字号、行高、字重和色调，并为窄宽选择适合的大小。核对多语言、长标题和链接，信息层级在断点两边都要可读。

## 适用边界

把角色硬绑定单一数值会损失跨语言弹性。

## 在样例中找这条线索

在富文本编辑器中输入或选中段落，通过工具栏应用标题或引语，检查印样。

- [`recipe/book-type-hierarchy/recommended`](examples/recommended/index.html)。在富文本编辑器中输入或选中段落，通过工具栏应用标题或引语，检查印样。
- [`recipe/book-type-hierarchy/avoid`](examples/avoid/index.html)。印样用同一字号和字重呈现各级标题与正文。
- [`recipe/book-type-hierarchy/comparison`](examples/comparison/index.html)。在富文本编辑器中输入或选中段落，通过工具栏应用标题或引语，检查印样。 对照观察：印样用同一字号和字重呈现各级标题与正文。

## 迁移后的复验

以角色标注标题、正文和元信息，验证断点后继续区分。

## 相关规则与源码

[为文字角色手选字号尺度](#/knowledge/principle/book-type-scale) · [并排混字号优先看文字基线](#/knowledge/principle/book-baseline) · [按阅读体验限制段落长度](#/knowledge/principle/book-line-length) · [以字号和行宽共同决定行高](#/knowledge/principle/book-line-height) · [同时调节字号、字重与对比度](#/knowledge/principle/book-size-weight) · [主次视觉层级](#/knowledge/pattern/book-hierarchy) · [文字基线与可读宽度](#/knowledge/pattern/book-baseline) · [文本宽度与基线](#/knowledge/quality-rule/book-text-rhythm)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Typography](../../shared/quality-book/Typography.jsx)

## 来源

- Adam Wathan & Steve Schoger · 建立类型标度 · 印刷页 88 · local-book:refactoring-ui-book#page=97
- Adam Wathan & Steve Schoger · 建立类型标度 · 印刷页 93 · local-book:refactoring-ui-book#page=102
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 102 · local-book:refactoring-ui-book#page=114
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 103 · local-book:refactoring-ui-book#page=115
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 104 · local-book:refactoring-ui-book#page=116
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 105 · local-book:refactoring-ui-book#page=117
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 106 · local-book:refactoring-ui-book#page=119
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)

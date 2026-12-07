# 以字号和行宽共同决定行高

紧行距在短行标题上还不错，换成长篇说明和窄栏，一段文字很快就变成一团。

## 迁移前先弄清它解决什么

保持正文内容相同，启用「窄列」后再把「正文字号」移到 23 像素。当前推荐样例使用 1.5 倍行高，对照为固定 1.12 倍，读数分别是约 34.5 与 25.8 像素。关掉「窄列」复验 1.75 倍。比例取自本地对照，正文在真实项目仍需同时检查语言、行长和排版密度。

## 适用边界

混排字形、缩放和截断需实际验证。

## 在样例中找这条线索

在左栏输入 Markdown 试读稿，观察右栏实时排版，再切换宽版核对行距。

- [`principle/book-line-height/recommended`](examples/recommended/index.html)。在左栏输入 Markdown 试读稿，观察右栏实时排版，再切换宽版核对行距。
- [`principle/book-line-height/avoid`](examples/avoid/index.html)。右栏的段落始终使用单倍行距。
- [`principle/book-line-height/comparison`](examples/comparison/index.html)。在左栏输入 Markdown 试读稿，观察右栏实时排版，再切换宽版核对行距。 对照观察：右栏的段落始终使用单倍行距。

## 迁移后的复验

保持内容相同，用窄宽和字号交叉检查行高。

## 相关规则与源码

[Typography 层级](#/knowledge/recipe/book-type-hierarchy) · [为文字角色手选字号尺度](#/knowledge/principle/book-type-scale) · [按主要使用尺度挑字体](#/knowledge/principle/book-choose-fonts) · [按阅读体验限制段落长度](#/knowledge/principle/book-line-length) · [并排混字号优先看文字基线](#/knowledge/principle/book-baseline) · [按语境决定链接强调程度](#/knowledge/principle/book-link-emphasis) · [文字基线与可读宽度](#/knowledge/pattern/book-baseline) · [文本宽度与基线](#/knowledge/quality-rule/book-text-rhythm)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Typography](../../shared/quality-book/Typography.jsx)

## 来源

- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 105 · local-book:refactoring-ui-book#page=117
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 106 · local-book:refactoring-ui-book#page=119

[原始记录与字段证据](references/sources.json)

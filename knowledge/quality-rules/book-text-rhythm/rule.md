# 文本宽度与基线

开发确认了字号和行高，却没试文字的实际行宽，标题边的小字也用视觉居中对齐了。

## 在实际页面上怎么判断

分开核验段落行宽和混字号基线。用同一段真实文本观察换行，用并排短标记验证对齐。字体回退和缩放改变时重跑。

## 适用边界

英文字符数经验不用于中文字数判定。

## 在样例中找这条线索

拖印样右侧尺寸柄或切换栏宽，编辑文稿并读取浏览器实际行数。

- [`quality-rule/book-text-rhythm/recommended`](examples/recommended/index.html)。拖印样右侧尺寸柄或切换栏宽，编辑文稿并读取浏览器实际行数。
- [`quality-rule/book-text-rhythm/avoid`](examples/avoid/index.html)。相同文稿与栏宽下压缩行高，影响节奏。
- [`quality-rule/book-text-rhythm/comparison`](examples/comparison/index.html)。拖印样右侧尺寸柄或切换栏宽，编辑文稿并读取浏览器实际行数。 对照观察：相同文稿与栏宽下压缩行高，影响节奏。

## 迁移后的复验

记录单行基线和实际段落宽度，包含语言长度变化。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Typography 层级](#/knowledge/recipe/book-type-hierarchy) · [为文字角色手选字号尺度](#/knowledge/principle/book-type-scale) · [按主要使用尺度挑字体](#/knowledge/principle/book-choose-fonts) · [按阅读体验限制段落长度](#/knowledge/principle/book-line-length) · [并排混字号优先看文字基线](#/knowledge/principle/book-baseline) · [以字号和行宽共同决定行高](#/knowledge/principle/book-line-height) · [按语境决定链接强调程度](#/knowledge/principle/book-link-emphasis)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Typography](../../shared/quality-book/Typography.jsx)

## 来源

- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 102 · local-book:refactoring-ui-book#page=114
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 103 · local-book:refactoring-ui-book#page=115
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 104 · local-book:refactoring-ui-book#page=116
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 105 · local-book:refactoring-ui-book#page=117
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 106 · local-book:refactoring-ui-book#page=119
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113

[原始记录与字段证据](references/sources.json)

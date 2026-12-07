# 按阅读体验限制段落长度

宽屏读一段很长的说明时，快速扫到行末后回到下一行，常常找错位置。

## 迁移前先弄清它解决什么

先在「样本文字」选择英文印刷说明，再将「容器宽度」从最小推到最大。推荐面将英文段落限制在 48ch，比较两侧首行字符数与实际行数。48ch 是排版长度单位，并非保证一行恰好 48 个字符。用中文印刷说明复验时，示例单独使用 30em，中文行长不能从英文字符计数直接推导。

## 适用边界

不能机械换成中文字符数或强加于表格。

## 打开对应实例

拖动阅读栏和标注栏之间的分隔线，在真实印张文字上读取换行和首行字数。

- [`principle/book-line-length/recommended`](examples/recommended/index.html)。拖动阅读栏和标注栏之间的分隔线，在真实印张文字上读取换行和首行字数。
- [`principle/book-line-length/avoid`](examples/avoid/index.html)。阅读正文完全填满可用空间，超宽时仍继续增长。
- [`principle/book-line-length/comparison`](examples/comparison/index.html)。拖动阅读栏和标注栏之间的分隔线，在真实印张文字上读取换行和首行字数。 对照观察：阅读正文完全填满可用空间，超宽时仍继续增长。

## 把验收条件带回业务

改变文本长度与排版宽度观察一行字符数和换行。

## 相关规则与源码

[Typography 层级](#/knowledge/recipe/book-type-hierarchy) · [为文字角色手选字号尺度](#/knowledge/principle/book-type-scale) · [按主要使用尺度挑字体](#/knowledge/principle/book-choose-fonts) · [并排混字号优先看文字基线](#/knowledge/principle/book-baseline) · [以字号和行宽共同决定行高](#/knowledge/principle/book-line-height) · [按语境决定链接强调程度](#/knowledge/principle/book-link-emphasis) · [文字基线与可读宽度](#/knowledge/pattern/book-baseline) · [文本宽度与基线](#/knowledge/quality-rule/book-text-rhythm)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Typography](../../shared/quality-book/Typography.jsx)

## 来源

- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113

[原始记录与字段证据](references/sources.json)

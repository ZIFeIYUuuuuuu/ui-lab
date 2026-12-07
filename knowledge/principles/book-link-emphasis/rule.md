# 按语境决定链接强调程度

文章里一条正文链接与普通词长得一样，另一方面，导航里每一项都用最强调的全文链接色。

## 迁移前先弄清它解决什么

链接权重从任务距离与语境决定。正文链接需要明确可发现。众多已知为链接的选项可用组结构减噪。保持键盘焦点，以及颜色以外的必要线索。

## 适用边界

不能要求 hover 才能识别关键链接，需保留键盘焦点。

## 打开对应实例

在目录打开校样注记，再回到引用段落，比较正文里的内文链接是否醒目。

- [`principle/book-link-emphasis/recommended`](examples/recommended/index.html)。在目录打开校样注记，再回到引用段落，比较正文里的内文链接是否醒目。
- [`principle/book-link-emphasis/avoid`](examples/avoid/index.html)。正文链接继承普通文字颜色并移除下划线。
- [`principle/book-link-emphasis/comparison`](examples/comparison/index.html)。在目录打开校样注记，再回到引用段落，比较正文里的内文链接是否醒目。 对照观察：正文链接继承普通文字颜色并移除下划线。

## 把验收条件带回业务

比较正文行内与高密度导航链接，强化在语境中变化。

## 相关规则与源码

[Navigation 当前项](#/knowledge/recipe/book-navigation-emphasis) · [为文字角色手选字号尺度](#/knowledge/principle/book-type-scale) · [按主要使用尺度挑字体](#/knowledge/principle/book-choose-fonts) · [按阅读体验限制段落长度](#/knowledge/principle/book-line-length) · [并排混字号优先看文字基线](#/knowledge/principle/book-baseline) · [以字号和行宽共同决定行高](#/knowledge/principle/book-line-height) · [文字基线与可读宽度](#/knowledge/pattern/book-baseline) · [文本宽度与基线](#/knowledge/quality-rule/book-text-rhythm)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Typography](../../shared/quality-book/Typography.jsx)

## 来源

- Adam Wathan & Steve Schoger · 并非每个链接都需要颜色 · 印刷页 109 · local-book:refactoring-ui-book#page=122

[原始记录与字段证据](references/sources.json)

# 按主要使用尺度挑字体

在海报尺寸中很好看的字，缩到表格和工具栏后，字腔和数字细节不容易辨认。

## 迁移前先弄清它解决什么

用实际主使用尺寸选字体。把最难区分的数字、相近字符和需要回退的文字拿出来读一遍，确认字重有合适档位。打印或大屏用字可以另选。

## 适用边界

中文字体字重和回退需按目标终端验证。

## 在样例中找这条线索

通过可搜索的字体样张选单，比较目标字号下的字母和数字。

- [`principle/book-choose-fonts/recommended`](examples/recommended/index.html)。通过可搜索的字体样张选单，比较目标字号下的字母和数字。
- [`principle/book-choose-fonts/avoid`](examples/avoid/index.html)。不同字号沿用同一字体决定。
- [`principle/book-choose-fonts/comparison`](examples/comparison/index.html)。通过可搜索的字体样张选单，比较目标字号下的字母和数字。 对照观察：不同字号沿用同一字体决定。

## 迁移后的复验

按实际小字号和调整后的行高试字形，区分字体实践与宿主继承。

## 相关规则与源码

[为文字角色手选字号尺度](#/knowledge/principle/book-type-scale) · [按阅读体验限制段落长度](#/knowledge/principle/book-line-length) · [并排混字号优先看文字基线](#/knowledge/principle/book-baseline) · [以字号和行宽共同决定行高](#/knowledge/principle/book-line-height) · [按语境决定链接强调程度](#/knowledge/principle/book-link-emphasis) · [文字基线与可读宽度](#/knowledge/pattern/book-baseline) · [文本宽度与基线](#/knowledge/quality-rule/book-text-rhythm) · [Typography 层级](#/knowledge/recipe/book-type-hierarchy)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DesignDecisions](../../shared/quality-scenarios/DesignDecisions.jsx)

## 来源

- Adam Wathan & Steve Schoger · 使用好的字体 · 印刷页 94 · local-book:refactoring-ui-book#page=105
- Adam Wathan & Steve Schoger · 使用好的字体 · 印刷页 96 · local-book:refactoring-ui-book#page=107

[原始记录与字段证据](references/sources.json)

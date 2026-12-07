# 分别调整组件文字与内距

为了让按钮更容易点，开发把字号和内距一起放大，工具栏的字也不再对齐。

## 迁移前先弄清它解决什么

字号由信息层级决定，内距和最小命中面积由输入方式与留白决定。让这两组参数可独立改变，检查字号不变时触屏点击能否更轻松。

## 适用边界

有本来就需等比例的图形或媒体。

## 在样例中找这条线索

选择字号或内距后调整旋钮，检查另一个值是否保持。

- [`principle/book-independent-sizing/recommended`](examples/recommended/index.html)。选择字号或内距后调整旋钮，检查另一个值是否保持。
- [`principle/book-independent-sizing/avoid`](examples/avoid/index.html)。字号和内距彼此耦合。
- [`principle/book-independent-sizing/comparison`](examples/comparison/index.html)。选择字号或内距后调整旋钮，检查另一个值是否保持。 对照观察：字号和内距彼此耦合。

## 迁移后的复验

文字变化和命中范围变化保持独立。


## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [按内容限制有效宽度](#/knowledge/principle/book-fit-content) · [固定、限宽和流体按内容选用](#/knowledge/principle/book-grid-width) · [内容限宽与独立比例](#/knowledge/pattern/book-width-fit) · [组件宽度与内容匹配](#/knowledge/quality-rule/book-responsive-width)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-independent-sizing/results.json)

## 来源

- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91

[原始记录与字段证据](references/sources.json)

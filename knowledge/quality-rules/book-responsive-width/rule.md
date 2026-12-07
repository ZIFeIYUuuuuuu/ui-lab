# 组件宽度与内容匹配

按钮在桌面下留了很多空位，放到侧栏却把长标签挤出边界。

## 在实际页面上怎么判断

同时试最短、最长真实内容和有限容器。分别记录换行、裁切、溢出与命中范围，按任务决定接受哪种变化。

## 适用边界

上限由项目确定，书中数值仅作例。

## 试出两种做法的差别

缩窄工作区或折叠导航，读出字段实际溢出量。

- [`quality-rule/book-responsive-width/recommended`](examples/recommended/index.html)。缩窄工作区或折叠导航，读出字段实际溢出量。
- [`quality-rule/book-responsive-width/avoid`](examples/avoid/index.html)。字段强制占据固定宽度。
- [`quality-rule/book-responsive-width/comparison`](examples/comparison/index.html)。缩窄工作区或折叠导航，读出字段实际溢出量。 对照观察：字段强制占据固定宽度。

## 这次在页面上核对什么

检查短长标签与极窄宽度，记录溢出和控制分布。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Drawer 视觉层次](#/knowledge/recipe/book-drawer-layering) · [Form 间距系统](#/knowledge/recipe/book-form-spacing) · [按内容限制有效宽度](#/knowledge/principle/book-fit-content) · [固定、限宽和流体按内容选用](#/knowledge/principle/book-grid-width) · [分别调整组件文字与内距](#/knowledge/principle/book-independent-sizing) · [内容限宽与独立比例](#/knowledge/pattern/book-width-fit)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 72 · local-book:refactoring-ui-book#page=79
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 78 · local-book:refactoring-ui-book#page=86
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91

[原始记录与字段证据](references/sources.json)

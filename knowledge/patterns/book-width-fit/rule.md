# 内容限宽与独立比例

卡片收窄时所有东西一起缩，正文、图和按钮的占比都变，最终既看不清字也点不准。

## 模式如何工作

分开控制容器的有效上限和内部内容比例。按文字留出可读空间，保持图片的裁切规则，操作可以换行。逐段试短内容过度展开和长内容挤出两类失败。

## 适用边界

媒体原比例和真正的多列比较可独立保留。

## 试出两种做法的差别

在画布定位节点，展开长说明，观察检查栏与总览的占宽。

- [`pattern/book-width-fit/recommended`](examples/recommended/index.html)。在画布定位节点，展开长说明，观察检查栏与总览的占宽。
- [`pattern/book-width-fit/avoid`](examples/avoid/index.html)。两栏固定平分宽度。
- [`pattern/book-width-fit/comparison`](examples/comparison/index.html)。在画布定位节点，展开长说明，观察检查栏与总览的占宽。 对照观察：两栏固定平分宽度。

## 这次在页面上核对什么

限宽和独立比例需有两个独立控制量的观测。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Form 间距系统](#/knowledge/recipe/book-form-spacing) · [按内容限制有效宽度](#/knowledge/principle/book-fit-content) · [固定、限宽和流体按内容选用](#/knowledge/principle/book-grid-width) · [分别调整组件文字与内距](#/knowledge/principle/book-independent-sizing) · [组件宽度与内容匹配](#/knowledge/quality-rule/book-responsive-width)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 65 · local-book:refactoring-ui-book#page=72
- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 70 · local-book:refactoring-ui-book#page=77
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 72 · local-book:refactoring-ui-book#page=79
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 78 · local-book:refactoring-ui-book#page=86
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91

[原始记录与字段证据](references/sources.json)

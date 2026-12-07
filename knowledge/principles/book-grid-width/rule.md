# 固定、限宽和流体按内容选用

给搜索框、按钮和正文都设成同样的百分比宽度，在某些窗口随便一拖就出现难读的奇怪伸展。

## 迁移前先弄清它解决什么

明确控件采用固定、限宽还是流式。可预期的短控件贴合内容，长表单可设置上限，列表常随容器铺开。先比较各自任务的可用范围。

## 适用边界

需要真实比例列关系的布局可继续用网格。

## 试出两种做法的差别

拖动工作区分隔柄并切换交付记录，检查固定栏与流体栏。

- [`principle/book-grid-width/recommended`](examples/recommended/index.html)。拖动工作区分隔柄并切换交付记录，检查固定栏与流体栏。
- [`principle/book-grid-width/avoid`](examples/avoid/index.html)。固定比例导致窄栏溢出。
- [`principle/book-grid-width/comparison`](examples/comparison/index.html)。拖动工作区分隔柄并切换交付记录，检查固定栏与流体栏。 对照观察：固定比例导致窄栏溢出。

## 这次在页面上核对什么

区分固定、限宽、流式控件，明确布局条件。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [按内容限制有效宽度](#/knowledge/principle/book-fit-content) · [分别调整组件文字与内距](#/knowledge/principle/book-independent-sizing) · [内容限宽与独立比例](#/knowledge/pattern/book-width-fit) · [组件宽度与内容匹配](#/knowledge/quality-rule/book-responsive-width)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 72 · local-book:refactoring-ui-book#page=79
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 78 · local-book:refactoring-ui-book#page=86

[原始记录与字段证据](references/sources.json)

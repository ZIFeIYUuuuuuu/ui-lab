# 从宽裕留白逐步收紧

表单一开始就排得很紧。等错误提示和长输入值出现，才发现整组没有喘息位置。

## 迁移前先弄清它解决什么

从容易识别的字段间距起步，用真实输入、错误提示和最窄宽度试填。密度应为用户任务服务，某些区域的紧凑可以局部决定，不必把所有空白一并压缩。

## 适用边界

高密度仪表板有自己的信息优先级。

## 试出两种做法的差别

切换密度并展开封面色样，观察不同留白下的摘要和操作空间。

- [`principle/book-start-spacious/recommended`](examples/recommended/index.html)。切换密度并展开封面色样，观察不同留白下的摘要和操作空间。
- [`principle/book-start-spacious/avoid`](examples/avoid/index.html)。紧凑档将工单内边距压缩至 1px。
- [`principle/book-start-spacious/comparison`](examples/comparison/index.html)。切换密度并展开封面色样，观察不同留白下的摘要和操作空间。 对照观察：紧凑档将工单内边距压缩至 1px。

## 这次在页面上核对什么

在密度拉高前先观察实际内容与命中区域。

## 相关规则与源码

[组间距大于组内距](#/knowledge/principle/book-spacing-group) · [先定义有限的设计选项](#/knowledge/principle/book-limit-choices) · [间距和尺寸采用有区分度的尺度](#/knowledge/principle/book-spacing-scale) · [间距分组](#/knowledge/pattern/book-spacing-groups) · [表单分组可辨](#/knowledge/quality-rule/book-group-spacing) · [Form 间距系统](#/knowledge/recipe/book-form-spacing)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 开始时留白过多 · 印刷页 56 · local-book:refactoring-ui-book#page=62
- Adam Wathan & Steve Schoger · 开始时留白过多 · 印刷页 58 · local-book:refactoring-ui-book#page=64

[原始记录与字段证据](references/sources.json)

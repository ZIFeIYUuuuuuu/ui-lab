# 先定义有限的设计选项

两个靠得很近的间距值在单页上差别不大，跨多个组件时却需要维护一长串偶然尺寸。

## 迁移前先弄清它解决什么

给常用设计选择一组有区别的档位，并同时用于不同内容。必要时允许有理由的例外，例如紧密标注。检查加一级是否能稳定改变分组或可读宽度。

## 适用边界

少见需求确需不同尺寸时记录例外。

## 试出两种做法的差别

从尺度列表选内距，核对真实版面和可选项总数。

- [`principle/book-limit-choices/recommended`](examples/recommended/index.html)。从尺度列表选内距，核对真实版面和可选项总数。
- [`principle/book-limit-choices/avoid`](examples/avoid/index.html)。连续列出大量相近数值。
- [`principle/book-limit-choices/comparison`](examples/comparison/index.html)。从尺度列表选内距，核对真实版面和可选项总数。 对照观察：连续列出大量相近数值。

## 这次在页面上核对什么

限定少量阶梯能力，同时演示两个不同区域应用同组 token。


## 相关规则与源码

[Color Scale 色阶系统](#/knowledge/recipe/book-color-scale) · [组间距大于组内距](#/knowledge/principle/book-spacing-group) · [从宽裕留白逐步收紧](#/knowledge/principle/book-start-spacious) · [间距和尺寸采用有区分度的尺度](#/knowledge/principle/book-spacing-scale) · [间距分组](#/knowledge/pattern/book-spacing-groups) · [表单分组可辨](#/knowledge/quality-rule/book-group-spacing) · [Form 间距系统](#/knowledge/recipe/book-form-spacing)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-limit-choices/results.json)

## 来源

- Adam Wathan & Steve Schoger · 限制你的选择 · 印刷页 24 · local-book:refactoring-ui-book#page=27

[原始记录与字段证据](references/sources.json)

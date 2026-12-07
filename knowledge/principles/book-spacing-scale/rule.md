# 间距和尺寸采用有区分度的尺度

同一面板只有一两像素的细小差异，人眼分不清分组，代码里却堆了很多独立常量。

## 迁移前先弄清它解决什么

定义少量有区别的间距和尺寸档，明确每一档用于组内、组间或容器。比较典型相邻级别的视觉差，避免只因为 token 名不同就当它们有层级。

## 适用边界

响应式容器还要允许流体空间。

## 在样例中找这条线索

步进工单密度并读取组内、组间和外侧实际使用值。

- [`principle/book-spacing-scale/recommended`](examples/recommended/index.html)。步进工单密度并读取组内、组间和外侧实际使用值。
- [`principle/book-spacing-scale/avoid`](examples/avoid/index.html)。尺度之间缺少一致递进关系。
- [`principle/book-spacing-scale/comparison`](examples/comparison/index.html)。步进工单密度并读取组内、组间和外侧实际使用值。 对照观察：尺度之间缺少一致递进关系。

## 迁移后的复验

暴露阶梯 token 的具体距离比例和变化，不复用仅切密度的案例。

## 相关规则与源码

[Form 间距系统](#/knowledge/recipe/book-form-spacing) · [组间距大于组内距](#/knowledge/principle/book-spacing-group) · [先定义有限的设计选项](#/knowledge/principle/book-limit-choices) · [从宽裕留白逐步收紧](#/knowledge/principle/book-start-spacious) · [间距分组](#/knowledge/pattern/book-spacing-groups) · [表单分组可辨](#/knowledge/quality-rule/book-group-spacing)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 60 · local-book:refactoring-ui-book#page=66
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 64 · local-book:refactoring-ui-book#page=70

[原始记录与字段证据](references/sources.json)

# 组间距大于组内距

姓名字段下的帮助文本离下一个标签更近，填表的人以为那是下一项的格式要求。

## 迁移前先弄清它解决什么

让标签、控件、帮助和错误组成一组，三者附近的距离小于组与组之间。动态新增错误后重新检查分组，别依赖初始无错页的视觉位置。

## 适用边界

空间不足时可辅以纹理、边界或其他明确分组。

## 打开对应实例

按分组勾选通知，检查组间留白与子项距离。

- [`principle/book-spacing-group/recommended`](examples/recommended/index.html)。按分组勾选通知，检查组间留白与子项距离。
- [`principle/book-spacing-group/avoid`](examples/avoid/index.html)。组外比组内更拥挤。
- [`principle/book-spacing-group/comparison`](examples/comparison/index.html)。按分组勾选通知，检查组间留白与子项距离。 对照观察：组外比组内更拥挤。

## 把验收条件带回业务

测组内和组间间距的差距，检查错误出现后归属。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Input 凹入处理](#/knowledge/recipe/book-input-inset) · [Form 间距系统](#/knowledge/recipe/book-form-spacing) · [先定义有限的设计选项](#/knowledge/principle/book-limit-choices) · [从宽裕留白逐步收紧](#/knowledge/principle/book-start-spacious) · [间距和尺寸采用有区分度的尺度](#/knowledge/principle/book-spacing-scale) · [间距分组](#/knowledge/pattern/book-spacing-groups) · [表单分组可辨](#/knowledge/quality-rule/book-group-spacing)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93

[原始记录与字段证据](references/sources.json)

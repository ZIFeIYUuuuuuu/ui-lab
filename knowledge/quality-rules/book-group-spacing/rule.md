# 表单分组可辨

测试人员把帮助文字配给了下一栏，表单截屏中每个输入框又确实各有一个标签。

## 在实际页面上怎么判断

把提示和错误当作附近的一组来验，记录相邻字段之间的距离关系。触发表单错误后再核对视觉归属和语义关联，不沿用初始截图结论。

## 适用边界

复杂分组可使用额外边界。

## 打开对应实例

填写分组表单并测量真实标签、字段与下一组的像素间距。

- [`quality-rule/book-group-spacing/recommended`](examples/recommended/index.html)。填写分组表单并测量真实标签、字段与下一组的像素间距。
- [`quality-rule/book-group-spacing/avoid`](examples/avoid/index.html)。组内远、组间近，归属变模糊。
- [`quality-rule/book-group-spacing/comparison`](examples/comparison/index.html)。填写分组表单并测量真实标签、字段与下一组的像素间距。 对照观察：组内远、组间近，归属变模糊。

## 把验收条件带回业务

让用户识别相邻字段帮助文本归属，补错误和条件字段。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Form 间距系统](#/knowledge/recipe/book-form-spacing) · [组间距大于组内距](#/knowledge/principle/book-spacing-group) · [先定义有限的设计选项](#/knowledge/principle/book-limit-choices) · [从宽裕留白逐步收紧](#/knowledge/principle/book-start-spacious) · [间距和尺寸采用有区分度的尺度](#/knowledge/principle/book-spacing-scale) · [间距分组](#/knowledge/pattern/book-spacing-groups)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 60 · local-book:refactoring-ui-book#page=66
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 64 · local-book:refactoring-ui-book#page=70

[原始记录与字段证据](references/sources.json)

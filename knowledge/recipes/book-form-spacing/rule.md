# Form 间距系统

表单增加有条件字段后，校验信息把间距挤变形，原先组内和组外的区分不复存在。

## 把规则落到组件

以表单组为单位组织标签、控件和说明，明确组内到组间的间距等级。动态和错误内容在原组内占空间。复验缩窄、长提示及键盘顺序。

## 适用边界

极密表单会变长，分区可能需要额外标题。

## 试出两种做法的差别

增加或移除一组收件人和邮箱，触发必填校验，再保存交付信息。

- [`recipe/book-form-spacing/recommended`](examples/recommended/index.html)。增加或移除一组收件人和邮箱，触发必填校验，再保存交付信息。
- [`recipe/book-form-spacing/avoid`](examples/avoid/index.html)。压缩字段组内边距和组间距。
- [`recipe/book-form-spacing/comparison`](examples/comparison/index.html)。增加或移除一组收件人和邮箱，触发必填校验，再保存交付信息。 对照观察：压缩字段组内边距和组间距。

## 这次在页面上核对什么

表单组使用明确的大小节奏，并独立验证错误状态。

## 相关规则与源码

[间距和尺寸采用有区分度的尺度](#/knowledge/principle/book-spacing-scale) · [组间距大于组内距](#/knowledge/principle/book-spacing-group) · [按内容限制有效宽度](#/knowledge/principle/book-fit-content) · [间距分组](#/knowledge/pattern/book-spacing-groups) · [内容限宽与独立比例](#/knowledge/pattern/book-width-fit) · [表单分组可辨](#/knowledge/quality-rule/book-group-spacing) · [组件宽度与内容匹配](#/knowledge/quality-rule/book-responsive-width) · [先定义有限的设计选项](#/knowledge/principle/book-limit-choices)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 60 · local-book:refactoring-ui-book#page=66
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 64 · local-book:refactoring-ui-book#page=70
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93
- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 65 · local-book:refactoring-ui-book#page=72
- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 70 · local-book:refactoring-ui-book#page=77
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 72 · local-book:refactoring-ui-book#page=79
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 78 · local-book:refactoring-ui-book#page=86
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113

[原始记录与字段证据](references/sources.json)

# Form 间距系统

表单标签和相邻输入难以配对。

## 适用情境与理由

表单标签和相邻输入难以配对。

先分字段内、字段间和分区三层，用可辨的 token 增量。

## 实现与取舍

**MUST**　把 label、字段、帮助和错误包成一组；以字宽约束正文，分别给组内与组间 token，缩窄时重排为单列。

**SHOULD**　标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。

极密表单会变长，分区可能需要额外标题。

## 操作与参数

本地工程示例：调整密度并填写字段。标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 紧凑排列　初始未选
- 印件名称　初始为空
- 纸张规格　初始为空

## 可运行实例

- [recipe/book-form-spacing/recommended](examples/recommended/index.html)　标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。
- [recipe/book-form-spacing/avoid](examples/avoid/index.html)　相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。
- [recipe/book-form-spacing/comparison](examples/comparison/index.html)　调整密度并填写字段

## 复验

1. 打开推荐案例，调整密度并填写字段。
2. 在反例上重复相同操作，检查是否出现以下现象：相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

用真实标签关联控件，校验时焦点和错误能定位。

## 关联知识

principle/book-spacing-scale、principle/book-spacing-group、principle/book-fit-content、pattern/book-spacing-groups、pattern/book-width-fit、quality-rule/book-group-spacing、quality-rule/book-responsive-width

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-form-spacing/results.json)

## 来源与定位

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

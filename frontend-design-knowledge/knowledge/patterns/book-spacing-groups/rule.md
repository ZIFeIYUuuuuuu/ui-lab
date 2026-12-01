# 间距分组

相邻信息的组内间距应明显小于分组外间距。

## 适用情境与理由

核对 card、form、input、table 的视觉分组及表面关系。

相邻信息的组内间距应明显小于分组外间距。

## 实现与取舍

**MUST**　相邻信息的组内间距应明显小于分组外间距。

**SHOULD**　标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。

过密界面不能牺牲目标大小和错误提示。

## 操作与参数

本地工程示例：调整密度并填写字段。标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 紧凑排列　初始未选
- 印件名称　初始为空
- 纸张规格　初始为空

## 可运行实例

- [pattern/book-spacing-groups/recommended](examples/recommended/index.html)　标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。
- [pattern/book-spacing-groups/avoid](examples/avoid/index.html)　相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。
- [pattern/book-spacing-groups/comparison](examples/comparison/index.html)　调整密度并填写字段

## 复验

1. 打开推荐案例，调整密度并填写字段。
2. 在反例上重复相同操作，检查是否出现以下现象：相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-card-spacing-depth、recipe/book-input-inset、recipe/book-form-spacing

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--book-spacing-groups/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 60 · local-book:refactoring-ui-book#page=66
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 64 · local-book:refactoring-ui-book#page=70
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93

[原始记录与字段证据](references/sources.json)

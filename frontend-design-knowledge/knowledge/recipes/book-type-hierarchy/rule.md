# Typography 层级

产品标题、正文和状态信息字号过多且阅读不稳。

## 适用情境与理由

产品标题、正文和状态信息字号过多且阅读不稳。

定义少量文本角色，按视觉重要性决定尺寸、字重和行高。

## 实现与取舍

**MUST**　落地 heading/body/meta 角色；混字号单行考虑 align-items: baseline；正文宽度用实际语言测试，避免照搬英文经验。

**SHOULD**　将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

混用上下居中、密集行高、过宽行长和平均字距。

把角色硬绑定单一数值会损失跨语言弹性。

## 操作与参数

本地工程示例：改变阅读宽度与字号。将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 阅读字号 16px　13–26，步长 1，初值 16

## 可运行实例

- [recipe/book-type-hierarchy/recommended](examples/recommended/index.html)　将标题、辅助文字按基线对齐，让连续正文独立限宽；正文链接保留下划线。
- [recipe/book-type-hierarchy/avoid](examples/avoid/index.html)　混用上下居中、密集行高、过宽行长和平均字距。
- [recipe/book-type-hierarchy/comparison](examples/comparison/index.html)　改变阅读宽度与字号

## 复验

1. 打开推荐案例，改变阅读宽度与字号。
2. 在反例上重复相同操作，检查是否出现以下现象：混用上下居中、密集行高、过宽行长和平均字距。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

语义级别保持正确，放大后内容可读且无截断。

## 关联知识

principle/book-type-scale、principle/book-baseline、principle/book-line-length、principle/book-line-height、principle/book-size-weight、pattern/book-hierarchy、pattern/book-baseline、quality-rule/book-text-rhythm、quality-rule/book-theme-contrast

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-type-hierarchy/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 建立类型标度 · 印刷页 88 · local-book:refactoring-ui-book#page=97
- Adam Wathan & Steve Schoger · 建立类型标度 · 印刷页 93 · local-book:refactoring-ui-book#page=102
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 102 · local-book:refactoring-ui-book#page=114
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 103 · local-book:refactoring-ui-book#page=115
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 104 · local-book:refactoring-ui-book#page=116
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 105 · local-book:refactoring-ui-book#page=117
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 106 · local-book:refactoring-ui-book#page=119
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)

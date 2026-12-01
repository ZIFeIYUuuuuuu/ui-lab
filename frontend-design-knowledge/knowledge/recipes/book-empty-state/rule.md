# Empty State 首次使用

第一次打开页面没有数据，没有清楚下一步。

## 适用情境与理由

第一次打开页面没有数据，没有清楚下一步。

以说明和主要动作建立可执行的起步路径。

## 实现与取舍

**MUST**　按首次空、过滤空、错误和加载状态拆分反馈；仅在可创建时显示创建路径，先隐藏无效过滤，再评估是否需图示。

**SHOULD**　首次空、过滤空与实际文件读取错误各有对应动作，填写名称即可在本地创建。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

把所有空结果写成相同文案，导入失败和无匹配时缺少针对性的说明。

图示和 CTA 增加布局，需要尊重本页任务和权限。

## 操作与参数

本地工程示例：建立校样或从本地文本导入，再筛选和恢复。首次空、过滤空与实际文件读取错误各有对应动作，填写名称即可在本地创建。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 访问模式　可编辑 / 只读
- 本地 JSON　选择本地文件
- 校样名称　初始为空

## 可运行实例

- [recipe/book-empty-state/recommended](examples/recommended/index.html)　首次空、过滤空与实际文件读取错误各有对应动作，填写名称即可在本地创建。
- [recipe/book-empty-state/avoid](examples/avoid/index.html)　把所有空结果写成相同文案，导入失败和无匹配时缺少针对性的说明。
- [recipe/book-empty-state/comparison](examples/comparison/index.html)　建立校样或从本地文本导入，再筛选和恢复

## 复验

1. 打开推荐案例，建立校样或从本地文本导入，再筛选和恢复。
2. 在反例上重复相同操作，检查是否出现以下现象：把所有空结果写成相同文案，导入失败和无匹配时缺少针对性的说明。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

状态说明可被读屏获取，行动按钮可聚焦，重要反馈不用纯色表达。

## 关联知识

principle/book-empty-state、principle/book-enrich-defaults、principle/book-importance、pattern/book-empty、pattern/book-hierarchy、quality-rule/book-empty-path、quality-rule/book-theme-contrast

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-empty-state/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 203 · local-book:refactoring-ui-book#page=219
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 204 · local-book:refactoring-ui-book#page=220
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 205 · local-book:refactoring-ui-book#page=221
- Adam Wathan & Steve Schoger · 为默认设置充电 · 印刷页 192 · local-book:refactoring-ui-book#page=208
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)

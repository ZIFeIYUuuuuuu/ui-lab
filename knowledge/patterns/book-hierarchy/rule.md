# 主次视觉层级

页面主命令明显，但标题、列表和次要按钮仍互相争抢，进入第二步后视线又失去线索。

## 模式如何工作

建立从区域到控件的层级。先决定读者要看哪一组，再决定组内先完成什么。用位置、字重、色面和密度组织层级，任务结束后重新核对主线。

## 适用边界

保留每个动作的可辨识状态。

## 在样例中找这条线索

签字或从附属命令退回修改，查看状态与两类入口的权重。

- [`pattern/book-hierarchy/recommended`](examples/recommended/index.html)。签字或从附属命令退回修改，查看状态与两类入口的权重。
- [`pattern/book-hierarchy/avoid`](examples/avoid/index.html)。附属命令也获得主按钮的填充。
- [`pattern/book-hierarchy/comparison`](examples/comparison/index.html)。签字或从附属命令退回修改，查看状态与两类入口的权重。 对照观察：附属命令也获得主按钮的填充。

## 迁移后的复验

主次层级要能跨多个控件与信息层级呈现，确认弹窗不足。

## 相关规则与源码

[Button 视觉主次](#/knowledge/recipe/book-button-hierarchy) · [Dialog 高程](#/knowledge/recipe/book-dialog-elevation) · [Typography 层级](#/knowledge/recipe/book-type-hierarchy) · [Empty State 首次使用](#/knowledge/recipe/book-empty-state) · [Navigation 当前项](#/knowledge/recipe/book-navigation-emphasis) · [Table 信息层级](#/knowledge/recipe/book-table-hierarchy) · [操作的视觉层级](#/knowledge/principle/action-hierarchy) · [按任务重要性安排显著性](#/knowledge/principle/book-importance)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Hierarchy](../../shared/quality-book/Hierarchy.jsx)

## 来源

- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60

[原始记录与字段证据](references/sources.json)

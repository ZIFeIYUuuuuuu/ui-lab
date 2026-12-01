# 主次视觉层级

先区分主要与辅助，再用字体、对比度和填充表达。

## 适用情境与理由

核对 button、card、dialog、navigation、table 的视觉分组及表面关系。

先区分主要与辅助，再用字体、对比度和填充表达。

## 实现与取舍

**MUST**　先区分主要与辅助，再用字体、对比度和填充表达。

**SHOULD**　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。

保留每个动作的可辨识状态。

## 操作与参数

本地工程示例：切换编辑与确认阶段。按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [pattern/book-hierarchy/recommended](examples/recommended/index.html)　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。
- [pattern/book-hierarchy/avoid](examples/avoid/index.html)　同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
- [pattern/book-hierarchy/comparison](examples/comparison/index.html)　切换编辑与确认阶段

## 复验

1. 打开推荐案例，切换编辑与确认阶段。
2. 在反例上重复相同操作，检查是否出现以下现象：同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-button-hierarchy、recipe/book-dialog-elevation、recipe/book-type-hierarchy、recipe/book-empty-state、recipe/book-navigation-emphasis、recipe/book-table-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--book-hierarchy/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60

[原始记录与字段证据](references/sources.json)

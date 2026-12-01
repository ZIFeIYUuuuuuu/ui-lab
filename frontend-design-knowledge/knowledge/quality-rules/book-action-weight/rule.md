# 主要操作辨识

用无色或缩略视图确认每个任务的主动作先于次动作，并保留风险文字。

## 适用情境与理由

button dialog

用无色或缩略视图确认每个任务的主动作先于次动作，并保留风险文字。

## 实现与取舍

**MUST**　用无色或缩略视图确认每个任务的主动作先于次动作，并保留风险文字。

**SHOULD**　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。

同阶段的等价选项可以同等强调。

## 操作与参数

本地工程示例：切换编辑与确认阶段。按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [quality-rule/book-action-weight/recommended](examples/recommended/index.html)　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。
- [quality-rule/book-action-weight/avoid](examples/avoid/index.html)　同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
- [quality-rule/book-action-weight/comparison](examples/comparison/index.html)　切换编辑与确认阶段

## 复验

1. 打开推荐案例，切换编辑与确认阶段。
2. 在反例上重复相同操作，检查是否出现以下现象：同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-button-hierarchy、recipe/book-dialog-elevation

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/quality-rule--book-action-weight/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35

[原始记录与字段证据](references/sources.json)

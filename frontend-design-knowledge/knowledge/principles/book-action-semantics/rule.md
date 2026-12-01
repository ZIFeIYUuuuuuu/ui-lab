# 按当前任务安排操作样式

主操作、次操作、低优先级操作采用不同的视觉处理。破坏性动作在它成为确认流程核心时才获得最强视觉样式。

## 适用情境与理由

工具栏、表单动作和确认对话框

危险语义与当前任务优先级是独立维度。

## 实现与取舍

**MUST**　主操作、次操作、低优先级操作采用不同的视觉处理。破坏性动作在它成为确认流程核心时才获得最强视觉样式。

**SHOULD**　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。

独立风险提示仍须醒目且有文字意义

## 操作与参数

本地工程示例：切换编辑与确认阶段。按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/book-action-semantics/recommended](examples/recommended/index.html)　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。
- [principle/book-action-semantics/avoid](examples/avoid/index.html)　同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
- [principle/book-action-semantics/comparison](examples/comparison/index.html)　切换编辑与确认阶段

## 复验

1. 打开推荐案例，切换编辑与确认阶段。
2. 在反例上重复相同操作，检查是否出现以下现象：同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-button-hierarchy、recipe/book-dialog-elevation

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-action-semantics/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60

[原始记录与字段证据](references/sources.json)

# 同时调节字号、字重与对比度

用正文可读字号、少量字重与适当对比度表达主次。

## 适用情境与理由

卡片、表单与密集列表

只放大标题或缩小辅助内容容易挤乱版面和降低可读性。

## 实现与取舍

**MUST**　用正文可读字号、少量字重与适当对比度表达主次。

**SHOULD**　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。

辅助文字仍须可读

## 操作与参数

本地工程示例：切换编辑与确认阶段。按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/book-size-weight/recommended](examples/recommended/index.html)　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。
- [principle/book-size-weight/avoid](examples/avoid/index.html)　同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
- [principle/book-size-weight/comparison](examples/comparison/index.html)　切换编辑与确认阶段

## 复验

1. 打开推荐案例，切换编辑与确认阶段。
2. 在反例上重复相同操作，检查是否出现以下现象：同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-type-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-size-weight/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37

[原始记录与字段证据](references/sources.json)

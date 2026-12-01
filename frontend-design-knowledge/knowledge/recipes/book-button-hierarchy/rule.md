# Button 视觉主次

同页多个操作都呈实心强调。

## 适用情境与理由

同页多个操作都呈实心强调。

以任务优先级分配填充、描边和文本，危险语义与优先级分别处理。

## 实现与取舍

**MUST**　盘点已有 variant，将主要动作保留强调填充，次动作降低填充强度，辅助项用文本；确认危险动作时重新评估任务主次。

**SHOULD**　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。

减弱次操作会降低可见性，需要保留名称和对比。

## 操作与参数

本地工程示例：切换编辑与确认阶段。按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [recipe/book-button-hierarchy/recommended](examples/recommended/index.html)　按当前任务分配填充、字重与次要信息的对比；风险动作保留明确名称。
- [recipe/book-button-hierarchy/avoid](examples/avoid/index.html)　同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
- [recipe/book-button-hierarchy/comparison](examples/comparison/index.html)　切换编辑与确认阶段

## 复验

1. 打开推荐案例，切换编辑与确认阶段。
2. 在反例上重复相同操作，检查是否出现以下现象：同时强化元数据、主次命令和图标，使不同任务阶段难以辨认。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

原生按钮语义、键盘焦点、禁用态和风险提示独立可见。

## 关联知识

principle/book-action-semantics、principle/book-importance、principle/book-weight-contrast、pattern/book-hierarchy、quality-rule/book-action-weight、quality-rule/book-theme-contrast

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-button-hierarchy/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 平衡重量和对比度 · 印刷页 48 · local-book:refactoring-ui-book#page=54
- Adam Wathan & Steve Schoger · 平衡重量和对比度 · 印刷页 51 · local-book:refactoring-ui-book#page=57
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)

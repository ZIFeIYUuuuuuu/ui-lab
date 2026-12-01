# Table 信息层级

表格列太多，每项都在高对比竞争。

## 适用情境与理由

表格列太多，每项都在高对比竞争。

突出主键和指标，合并无需独立排序的相关辅助字段，减少视觉噪声。

## 实现与取舍

**MUST**　保留语义表头，按任务重排视觉优先级；数字同精度并右对齐；谨慎减少边线，必要时用背景、间距或保留必要边界。

**SHOULD**　保留列头、同精度数字和右对齐；辅助说明跟随名称。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

数字混用精度且靠左，使数量级难以比较。

合并字段可能改变可扫视性与导出结构。

## 操作与参数

本地工程示例：按印量排序并比较数字。保留列头、同精度数字和右对齐；辅助说明跟随名称。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [recipe/book-table-hierarchy/recommended](examples/recommended/index.html)　保留列头、同精度数字和右对齐；辅助说明跟随名称。
- [recipe/book-table-hierarchy/avoid](examples/avoid/index.html)　数字混用精度且靠左，使数量级难以比较。
- [recipe/book-table-hierarchy/comparison](examples/comparison/index.html)　按印量排序并比较数字

## 复验

1. 打开推荐案例，按印量排序并比较数字。
2. 在反例上重复相同操作，检查是否出现以下现象：数字混用精度且靠左，使数量级难以比较。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

列标、单位、排序与行操作对键盘和读屏明确，状态有文本或图形线索。

## 关联知识

principle/book-importance、principle/book-labels、principle/book-readable-alignment、principle/book-rethink-components、principle/book-fewer-borders、pattern/book-hierarchy、pattern/book-quiet-separation、quality-rule/book-table-scan、quality-rule/book-role-colors

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-table-hierarchy/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 41 · local-book:refactoring-ui-book#page=46
- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 43 · local-book:refactoring-ui-book#page=49
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 111 · local-book:refactoring-ui-book#page=124
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 113 · local-book:refactoring-ui-book#page=126
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 210 · local-book:refactoring-ui-book#page=226
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 212 · local-book:refactoring-ui-book#page=228
- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 206 · local-book:refactoring-ui-book#page=222
- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 209 · local-book:refactoring-ui-book#page=225
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161

[原始记录与字段证据](references/sources.json)

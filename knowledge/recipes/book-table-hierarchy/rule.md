# Table 信息层级

数据表补了许多辅助列，每列同等显眼。任务只是先确定要处理哪一行，再精确比较两个数值。

## 把规则落到组件

明确主要识别字段和真正要用于比较的指标。可将无需独立排序的信息归入已有单元格，保留列头、对齐、键盘及排序规则，并复验导出需求。

## 适用边界

合并字段可能改变可扫视性与导出结构。

## 试出两种做法的差别

将库存表排序并选择具体记录，核对排序后的明细归属。

- [`recipe/book-table-hierarchy/recommended`](examples/recommended/index.html)。将库存表排序并选择具体记录，核对排序后的明细归属。
- [`recipe/book-table-hierarchy/avoid`](examples/avoid/index.html)。数字和次要单位缺少层级与尾对齐。
- [`recipe/book-table-hierarchy/comparison`](examples/comparison/index.html)。将库存表排序并选择具体记录，核对排序后的明细归属。 对照观察：数字和次要单位缺少层级与尾对齐。

## 这次在页面上核对什么

表格需兼顾先扫关键列和精确比较，数据变化后继续成立。

## 相关规则与源码

[按任务重要性安排显著性](#/knowledge/principle/book-importance) · [按上下文决定标签密度](#/knowledge/principle/book-labels) · [按内容类型对齐](#/knowledge/principle/book-readable-alignment) · [按任务重新组织已有组件的外观](#/knowledge/principle/book-rethink-components) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders) · [主次视觉层级](#/knowledge/pattern/book-hierarchy) · [减少边框与信息分层](#/knowledge/pattern/book-quiet-separation) · [表格扫描与比较](#/knowledge/quality-rule/book-table-scan)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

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

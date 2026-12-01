# 表格扫描与比较

对比同列数字、保留列头和独立排序，压弱可以合并的辅助字段。

## 适用情境与理由

table

对比同列数字、保留列头和独立排序，压弱可以合并的辅助字段。

## 实现与取舍

**MUST**　对比同列数字、保留列头和独立排序，压弱可以合并的辅助字段。

**SHOULD**　保留列头、同精度数字和右对齐；辅助说明跟随名称。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

数字混用精度且靠左，使数量级难以比较。

不同单位、精度和权限应另行处理。

## 操作与参数

本地工程示例：按印量排序并比较数字。保留列头、同精度数字和右对齐；辅助说明跟随名称。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [quality-rule/book-table-scan/recommended](examples/recommended/index.html)　保留列头、同精度数字和右对齐；辅助说明跟随名称。
- [quality-rule/book-table-scan/avoid](examples/avoid/index.html)　数字混用精度且靠左，使数量级难以比较。
- [quality-rule/book-table-scan/comparison](examples/comparison/index.html)　按印量排序并比较数字

## 复验

1. 打开推荐案例，按印量排序并比较数字。
2. 在反例上重复相同操作，检查是否出现以下现象：数字混用精度且靠左，使数量级难以比较。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-table-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/quality-rule--book-table-scan/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 41 · local-book:refactoring-ui-book#page=46
- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 43 · local-book:refactoring-ui-book#page=49
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 111 · local-book:refactoring-ui-book#page=124
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 113 · local-book:refactoring-ui-book#page=126
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 210 · local-book:refactoring-ui-book#page=226
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 212 · local-book:refactoring-ui-book#page=228

[原始记录与字段证据](references/sources.json)

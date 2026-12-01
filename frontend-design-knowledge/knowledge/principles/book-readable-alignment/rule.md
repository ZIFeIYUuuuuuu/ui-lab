# 按内容类型对齐

长文本贴阅读起始边；同类数字右对齐，保证小数精度一致后更便于比较。

## 适用情境与理由

表格数字、段落和指标

固定起点帮助读段落和比较量级。

## 实现与取舍

**MUST**　长文本贴阅读起始边；同类数字右对齐，保证小数精度一致后更便于比较。

**SHOULD**　保留列头、同精度数字和右对齐；辅助说明跟随名称。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

数字混用精度且靠左，使数量级难以比较。

文本方向和不同计量单位需单独处理

## 操作与参数

本地工程示例：按印量排序并比较数字。保留列头、同精度数字和右对齐；辅助说明跟随名称。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/book-readable-alignment/recommended](examples/recommended/index.html)　保留列头、同精度数字和右对齐；辅助说明跟随名称。
- [principle/book-readable-alignment/avoid](examples/avoid/index.html)　数字混用精度且靠左，使数量级难以比较。
- [principle/book-readable-alignment/comparison](examples/comparison/index.html)　按印量排序并比较数字

## 复验

1. 打开推荐案例，按印量排序并比较数字。
2. 在反例上重复相同操作，检查是否出现以下现象：数字混用精度且靠左，使数量级难以比较。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-table-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-readable-alignment/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 111 · local-book:refactoring-ui-book#page=124
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 113 · local-book:refactoring-ui-book#page=126

[原始记录与字段证据](references/sources.json)

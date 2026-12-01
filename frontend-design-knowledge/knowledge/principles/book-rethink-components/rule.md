# 按任务重新组织已有组件的外观

下拉可容纳丰富内容；无需排序的相关表格字段可合并，重要单选项可用可选卡。

## 适用情境与理由

菜单需说明、表格列太碎、关键套餐选择

传统皮肤并不限制内容结构。

## 实现与取舍

**MUST**　下拉可容纳丰富内容；无需排序的相关表格字段可合并，重要单选项可用可选卡。

**SHOULD**　让完整说明成为原生单选标签的点击区域。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

只把单选框与名称关联，说明独立堆放，选择时需来回对应。

独立排序、扫描和键盘操作仍要保留

## 操作与参数

本地工程示例：选择装订工艺。让完整说明成为原生单选标签的点击区域。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 骑马钉 · 适合薄册　初始已选
- 线装 · 可平摊阅读　初始未选

## 可运行实例

- [principle/book-rethink-components/recommended](examples/recommended/index.html)　让完整说明成为原生单选标签的点击区域。
- [principle/book-rethink-components/avoid](examples/avoid/index.html)　只把单选框与名称关联，说明独立堆放，选择时需来回对应。
- [principle/book-rethink-components/comparison](examples/comparison/index.html)　选择装订工艺

## 复验

1. 打开推荐案例，选择装订工艺。
2. 在反例上重复相同操作，检查是否出现以下现象：只把单选框与名称关联，说明独立堆放，选择时需来回对应。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-table-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-rethink-components/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 210 · local-book:refactoring-ui-book#page=226
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 212 · local-book:refactoring-ui-book#page=228

[原始记录与字段证据](references/sources.json)

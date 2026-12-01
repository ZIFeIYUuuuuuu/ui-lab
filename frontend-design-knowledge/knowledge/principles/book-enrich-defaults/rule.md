# 优先强化已有控件与标记

选择有内容意义的图标，原生控件可以用品牌色改变已选状态。

## 适用情境与理由

列表、引用、单选框和复选框

已有元素的变化能提供精致感而不增加新噪声。

## 实现与取舍

**MUST**　选择有内容意义的图标，原生控件可以用品牌色改变已选状态。

**SHOULD**　保留原生复选框，以低对比表面和单条强调边标记选中组。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。

定制后应保留原语可访问性

## 操作与参数

本地工程示例：选择校对项目。保留原生复选框，以低对比表面和单条强调边标记选中组。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 封面　初始已选
- 目录　初始未选
- 正文　初始未选

## 可运行实例

- [principle/book-enrich-defaults/recommended](examples/recommended/index.html)　保留原生复选框，以低对比表面和单条强调边标记选中组。
- [principle/book-enrich-defaults/avoid](examples/avoid/index.html)　每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。
- [principle/book-enrich-defaults/comparison](examples/comparison/index.html)　选择校对项目

## 复验

1. 打开推荐案例，选择校对项目。
2. 在反例上重复相同操作，检查是否出现以下现象：每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-empty-state

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-enrich-defaults/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 为默认设置充电 · 印刷页 192 · local-book:refactoring-ui-book#page=208

[原始记录与字段证据](references/sources.json)

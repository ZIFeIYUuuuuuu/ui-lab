# 先试间距、背景差和阴影做分隔

共同的表面差异和适当间距可代替重复边线；边界仍不清晰时保留必要线条。

## 适用情境与理由

列表、卡片和已有背景分区

边框过多会把所有区域赋予相近的视觉重量。

## 实现与取舍

**MUST**　共同的表面差异和适当间距可代替重复边线；边界仍不清晰时保留必要线条。

**SHOULD**　保留原生复选框，以低对比表面和单条强调边标记选中组。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。

输入边界、复杂表格可仍需明确线索

## 操作与参数

本地工程示例：选择校对项目。保留原生复选框，以低对比表面和单条强调边标记选中组。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 封面　初始已选
- 目录　初始未选
- 正文　初始未选

## 可运行实例

- [principle/book-fewer-borders/recommended](examples/recommended/index.html)　保留原生复选框，以低对比表面和单条强调边标记选中组。
- [principle/book-fewer-borders/avoid](examples/avoid/index.html)　每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。
- [principle/book-fewer-borders/comparison](examples/comparison/index.html)　选择校对项目

## 复验

1. 打开推荐案例，选择校对项目。
2. 在反例上重复相同操作，检查是否出现以下现象：每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-card-spacing-depth、recipe/book-table-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-fewer-borders/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 206 · local-book:refactoring-ui-book#page=222
- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 209 · local-book:refactoring-ui-book#page=225

[原始记录与字段证据](references/sources.json)

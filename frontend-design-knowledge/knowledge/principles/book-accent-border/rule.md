# 用少量强调边表达重点

可将短色边置于卡片、当前导航或提示的起始边。

## 适用情境与理由

当前导航、重点卡片和提醒

简单条带可以建立识别和分区。

## 实现与取舍

**MUST**　可将短色边置于卡片、当前导航或提示的起始边。

**SHOULD**　保留原生复选框，以低对比表面和单条强调边标记选中组。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。

不能把细色边作为选中或错误的唯一提示

## 操作与参数

本地工程示例：选择校对项目。保留原生复选框，以低对比表面和单条强调边标记选中组。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 封面　初始已选
- 目录　初始未选
- 正文　初始未选

## 可运行实例

- [principle/book-accent-border/recommended](examples/recommended/index.html)　保留原生复选框，以低对比表面和单条强调边标记选中组。
- [principle/book-accent-border/avoid](examples/avoid/index.html)　每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。
- [principle/book-accent-border/comparison](examples/comparison/index.html)　选择校对项目

## 复验

1. 打开推荐案例，选择校对项目。
2. 在反例上重复相同操作，检查是否出现以下现象：每一行都使用强调边、强纹理和高对比分隔，削弱选中项的独特线索。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-navigation-emphasis

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-accent-border/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 195 · local-book:refactoring-ui-book#page=211
- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 196 · local-book:refactoring-ui-book#page=212

[原始记录与字段证据](references/sources.json)

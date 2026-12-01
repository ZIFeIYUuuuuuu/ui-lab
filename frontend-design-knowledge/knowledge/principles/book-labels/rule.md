# 按上下文决定标签密度

用格式、位置或自然语言说明展示值；重复的可比较值仍可配标签。

## 适用情境与理由

已格式化的价格、身份信息或 Dashboard

标签过多会争夺注意，缺少必要标签会妨碍浏览。

## 实现与取舍

**MUST**　用格式、位置或自然语言说明展示值；重复的可比较值仍可配标签。

**SHOULD**　详情用自然语句，比较时列名只出现一次并与数据对齐。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

每个值重复前缀，占据用于读数的空间。

表单字段的可访问标签和必要单位不可省略

## 操作与参数

本地工程示例：切换单份详情与多份比较。详情用自然语句，比较时列名只出现一次并与数据对齐。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/book-labels/recommended](examples/recommended/index.html)　详情用自然语句，比较时列名只出现一次并与数据对齐。
- [principle/book-labels/avoid](examples/avoid/index.html)　每个值重复前缀，占据用于读数的空间。
- [principle/book-labels/comparison](examples/comparison/index.html)　切换单份详情与多份比较

## 复验

1. 打开推荐案例，切换单份详情与多份比较。
2. 在反例上重复相同操作，检查是否出现以下现象：每个值重复前缀，占据用于读数的空间。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-table-hierarchy

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-labels/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 41 · local-book:refactoring-ui-book#page=46
- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 43 · local-book:refactoring-ui-book#page=49

[原始记录与字段证据](references/sources.json)

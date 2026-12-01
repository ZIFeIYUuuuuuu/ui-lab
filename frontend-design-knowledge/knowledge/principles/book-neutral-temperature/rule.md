# 让中性阶的色温一致

灰色可带少量蓝或暖色倾向，深浅两端按感知补偿。

## 适用情境与理由

同主题的背景、文字和边界

零饱和不是唯一中性形式，混用无意的色温会割裂表面。

## 实现与取舍

**MUST**　灰色可带少量蓝或暖色倾向，深浅两端按感知补偿。

**SHOULD**　背景、边缘与正文共享低饱和色相，深浅两端保留温度连续性。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

中间几阶突然切换冷暖色相，叠放时显得脏杂。

不得以色温替代文字对比或状态编码

## 操作与参数

本地工程示例：切换暖灰和冷灰表面。背景、边缘与正文共享低饱和色相，深浅两端保留温度连续性。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 暖灰　初始已选

## 可运行实例

- [principle/book-neutral-temperature/recommended](examples/recommended/index.html)　背景、边缘与正文共享低饱和色相，深浅两端保留温度连续性。
- [principle/book-neutral-temperature/avoid](examples/avoid/index.html)　中间几阶突然切换冷暖色相，叠放时显得脏杂。
- [principle/book-neutral-temperature/comparison](examples/comparison/index.html)　切换暖灰和冷灰表面

## 复验

1. 打开推荐案例，切换暖灰和冷灰表面。
2. 在反例上重复相同操作，检查是否出现以下现象：中间几阶突然切换冷暖色相，叠放时显得脏杂。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-color-scale

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-neutral-temperature/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154

[原始记录与字段证据](references/sources.json)

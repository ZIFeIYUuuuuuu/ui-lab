# 先定义有限的设计选项

为颜色、排版、间距等常见决策建立只含可区分选项的尺度。

## 适用情境与理由

常见组件共享决策

把反复挑选接近值的成本变成一次系统判断。

## 实现与取舍

**MUST**　为颜色、排版、间距等常见决策建立只含可区分选项的尺度。

**SHOULD**　只提供少量可区分的间距选项，在真实按钮中比较相邻两档。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

把每个像素都作为选项，产生大量难以区分的变体。

少见需求确需不同尺寸时记录例外

## 操作与参数

本地工程示例：为操作控件选择间距尺度。只提供少量可区分的间距选项，在真实按钮中比较相邻两档。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 按钮内距　4px / 8px / 12px / 20px / 32px

## 可运行实例

- [principle/book-limit-choices/recommended](examples/recommended/index.html)　只提供少量可区分的间距选项，在真实按钮中比较相邻两档。
- [principle/book-limit-choices/avoid](examples/avoid/index.html)　把每个像素都作为选项，产生大量难以区分的变体。
- [principle/book-limit-choices/comparison](examples/comparison/index.html)　为操作控件选择间距尺度

## 复验

1. 打开推荐案例，为操作控件选择间距尺度。
2. 在反例上重复相同操作，检查是否出现以下现象：把每个像素都作为选项，产生大量难以区分的变体。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-color-scale

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-limit-choices/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 限制你的选择 · 印刷页 24 · local-book:refactoring-ui-book#page=27

[原始记录与字段证据](references/sources.json)

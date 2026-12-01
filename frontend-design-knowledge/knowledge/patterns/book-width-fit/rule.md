# 内容限宽与独立比例

使用内容上限与流体下限，按宽度分别调布局及内距。

## 适用情境与理由

核对 card、sidebar、form 的视觉分组及表面关系。

使用内容上限与流体下限，按宽度分别调布局及内距。

## 实现与取舍

**MUST**　使用内容上限与流体下限，按宽度分别调布局及内距。

**SHOULD**　主区可收缩，表单按内容限宽，窄屏独立收紧内距。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

采用固定卡宽和按比例放大的内距，小容器出现水平溢出。

媒体原比例和真正的多列比较可独立保留。

## 操作与参数

本地工程示例：改变容器宽度。主区可收缩，表单按内容限宽，窄屏独立收紧内距。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 容器 340px　180–650，步长 1，初值 340
- 收件人　初始为空

## 可运行实例

- [pattern/book-width-fit/recommended](examples/recommended/index.html)　主区可收缩，表单按内容限宽，窄屏独立收紧内距。
- [pattern/book-width-fit/avoid](examples/avoid/index.html)　采用固定卡宽和按比例放大的内距，小容器出现水平溢出。
- [pattern/book-width-fit/comparison](examples/comparison/index.html)　改变容器宽度

## 复验

1. 打开推荐案例，改变容器宽度。
2. 在反例上重复相同操作，检查是否出现以下现象：采用固定卡宽和按比例放大的内距，小容器出现水平溢出。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-card-spacing-depth、recipe/book-form-spacing

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--book-width-fit/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 65 · local-book:refactoring-ui-book#page=72
- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 70 · local-book:refactoring-ui-book#page=77
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 72 · local-book:refactoring-ui-book#page=79
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 78 · local-book:refactoring-ui-book#page=86
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91

[原始记录与字段证据](references/sources.json)

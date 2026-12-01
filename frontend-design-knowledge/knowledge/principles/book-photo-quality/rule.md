# 用接近交付的图像设计

尽早使用质量和内容接近最终版的照片，必要时委托摄影或选择适当的图库。

## 适用情境与理由

Hero、产品卡片和图库

占位照片会隐去真正构图和对比问题。

## 实现与取舍

**MUST**　尽早使用质量和内容接近最终版的照片，必要时委托摄影或选择适当的图库。

**SHOULD**　使用已知尺寸的肖像检查裁切区域，再用自己的交付图片替换比较。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

用空色块决定构图，无法看出主体是否被截断。

无图即可理解的任务不必添加装饰照片

## 操作与参数

本地工程示例：替换交付照片检查构图。使用已知尺寸的肖像检查裁切区域，再用自己的交付图片替换比较。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 裁切焦点 28%　0–100，步长 1，初值 28
- 替换图片　选择本地文件

## 可运行实例

- [principle/book-photo-quality/recommended](examples/recommended/index.html)　使用已知尺寸的肖像检查裁切区域，再用自己的交付图片替换比较。
- [principle/book-photo-quality/avoid](examples/avoid/index.html)　用空色块决定构图，无法看出主体是否被截断。
- [principle/book-photo-quality/comparison](examples/comparison/index.html)　替换交付照片检查构图

## 复验

1. 打开推荐案例，替换交付照片检查构图。
2. 在反例上重复相同操作，检查是否出现以下现象：用空色块决定构图，无法看出主体是否被截断。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-photo-quality/results.json)

移植图像示例时需一并提供 [肖像文件](/grace-hopper.jpg)。

## 来源与定位

- Adam Wathan & Steve Schoger · 使用好照片 · 印刷页 174 · local-book:refactoring-ui-book#page=189

[原始记录与字段证据](references/sources.json)

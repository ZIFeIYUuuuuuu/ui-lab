# 用固定比例和裁切管理不确定图片

以稳定的媒体框容纳上传图，按比例裁切。与背景相融时可考虑细弱 inset 或半透明边界。

## 适用情境与理由

头像、上传图网格和产品卡

波动的固有比例及不确定底色会破坏网格。

## 实现与取舍

**MUST**　以稳定的媒体框容纳上传图，按比例裁切。与背景相融时可考虑细弱 inset 或半透明边界。

**SHOULD**　固定媒体框、独立的局部遮罩和可调焦点共同保护图像与标题。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

图像随其原始比例撑开，标题直接叠在不可预测的明暗区域。

不能切掉决定内容意义的主体或文本

## 操作与参数

本地工程示例：改变裁切位置，或选择本地图片。固定媒体框、独立的局部遮罩和可调焦点共同保护图像与标题。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 裁切焦点 28%　0–100，步长 1，初值 28
- 替换图片　选择本地文件

## 可运行实例

- [principle/book-user-media/recommended](examples/recommended/index.html)　固定媒体框、独立的局部遮罩和可调焦点共同保护图像与标题。
- [principle/book-user-media/avoid](examples/avoid/index.html)　图像随其原始比例撑开，标题直接叠在不可预测的明暗区域。
- [principle/book-user-media/comparison](examples/comparison/index.html)　改变裁切位置，或选择本地图片

## 复验

1. 打开推荐案例，改变裁切位置，或选择本地图片。
2. 在反例上重复相同操作，检查是否出现以下现象：图像随其原始比例撑开，标题直接叠在不可预测的明暗区域。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-image-contrast

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-user-media/results.json)

移植图像示例时需一并提供 [肖像文件](/grace-hopper.jpg)。

## 来源与定位

- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 187 · local-book:refactoring-ui-book#page=203
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 188 · local-book:refactoring-ui-book#page=204
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 189 · local-book:refactoring-ui-book#page=205

[原始记录与字段证据](references/sources.json)

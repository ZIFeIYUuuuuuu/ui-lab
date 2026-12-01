# Image Contrast 图像文字

图片上叠字在某些裁切或用户图片上难读。

## 适用情境与理由

图片上叠字在某些裁切或用户图片上难读。

让文字区拥有稳定局部背景，再处理图片比例和主体。

## 实现与取舍

**MUST**　给图片固定容器比例，保留可调 object-position；比较局部遮罩、品牌色处理及独立文字区。

**SHOULD**　固定媒体框、独立的局部遮罩和可调焦点共同保护图像与标题。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

图像随其原始比例撑开，标题直接叠在不可预测的明暗区域。

强遮罩会遮蔽主体，裁剪也可能丢失有效信息。

## 操作与参数

本地工程示例：改变裁切位置，或选择本地图片。固定媒体框、独立的局部遮罩和可调焦点共同保护图像与标题。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 裁切焦点 28%　0–100，步长 1，初值 28
- 替换图片　选择本地文件

## 可运行实例

- [recipe/book-image-contrast/recommended](examples/recommended/index.html)　固定媒体框、独立的局部遮罩和可调焦点共同保护图像与标题。
- [recipe/book-image-contrast/avoid](examples/avoid/index.html)　图像随其原始比例撑开，标题直接叠在不可预测的明暗区域。
- [recipe/book-image-contrast/comparison](examples/comparison/index.html)　改变裁切位置，或选择本地图片

## 复验

1. 打开推荐案例，改变裁切位置，或选择本地图片。
2. 在反例上重复相同操作，检查是否出现以下现象：图像随其原始比例撑开，标题直接叠在不可预测的明暗区域。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 无障碍约束

核对最差区域的前景/背景对比；给有内容意义的图片合适替代文本。

## 关联知识

principle/book-image-contrast、principle/book-user-media、principle/book-contrast、pattern/book-image-surface、quality-rule/book-media-crop、quality-rule/book-theme-contrast

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/recipe--book-image-contrast/results.json)

移植图像示例时需一并提供 [肖像文件](/grace-hopper.jpg)。

## 来源与定位

- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 187 · local-book:refactoring-ui-book#page=203
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 188 · local-book:refactoring-ui-book#page=204
- Adam Wathan & Steve Schoger · 小心用户上传的内容 · 印刷页 189 · local-book:refactoring-ui-book#page=205
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156

[原始记录与字段证据](references/sources.json)

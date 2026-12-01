# 用低保真先定结构

用粗稿和灰度区分结构与重量，把品牌细节留到构图成立之后。

## 适用情境与理由

探索未知布局或任务

减少字体和颜色的干扰，先判断哪个元素必须突出。

## 实现与取舍

**MUST**　用粗稿和灰度区分结构与重量，把品牌细节留到构图成立之后。

**SHOULD**　切换时采用一组协调的字号、语气、留白和圆角；灰稿保留原有结构。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

为每种元素分别指定不一致的尺度与品牌处理。

品牌素材本身决定内容结构的场景

## 操作与参数

本地工程示例：选择设计尺度。切换时采用一组协调的字号、语气、留白和圆角；灰稿保留原有结构。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 视觉语言　灰稿 / 出版 / 工作台

## 可运行实例

- [principle/book-defer-detail/recommended](examples/recommended/index.html)　切换时采用一组协调的字号、语气、留白和圆角；灰稿保留原有结构。
- [principle/book-defer-detail/avoid](examples/avoid/index.html)　为每种元素分别指定不一致的尺度与品牌处理。
- [principle/book-defer-detail/comparison](examples/comparison/index.html)　选择设计尺度

## 复验

1. 打开推荐案例，选择设计尺度。
2. 在反例上重复相同操作，检查是否出现以下现象：为每种元素分别指定不一致的尺度与品牌处理。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-defer-detail/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 细节在后 · 印刷页 10 · local-book:refactoring-ui-book#page=11
- Adam Wathan & Steve Schoger · 细节在后 · 印刷页 11 · local-book:refactoring-ui-book#page=13

[原始记录与字段证据](references/sources.json)

# 让需要连接的视觉层跨过边界

卡片或媒体跨过相邻背景区域，两张图片重叠时可保留边界间隔。

## 适用情境与理由

静态营销卡片、画廊与局部浮层

重叠表达前后及视觉联系。

## 实现与取舍

**MUST**　卡片或媒体跨过相邻背景区域，两张图片重叠时可保留边界间隔。

**SHOULD**　卡片跨过上下色面，以白色边缘保留与背景的分离。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

表面完全退到下一分区，失去对上方对象的连接。

不得遮住文字、点击区或焦点环

## 操作与参数

本地工程示例：展开跨区卡片。卡片跨过上下色面，以白色边缘保留与背景的分离。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/book-overlap/recommended](examples/recommended/index.html)　卡片跨过上下色面，以白色边缘保留与背景的分离。
- [principle/book-overlap/avoid](examples/avoid/index.html)　表面完全退到下一分区，失去对上方对象的连接。
- [principle/book-overlap/comparison](examples/comparison/index.html)　展开跨区卡片

## 复验

1. 打开推荐案例，展开跨区卡片。
2. 在反例上重复相同操作，检查是否出现以下现象：表面完全退到下一分区，失去对上方对象的连接。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-drawer-layering

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-overlap/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 170 · local-book:refactoring-ui-book#page=185
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 171 · local-book:refactoring-ui-book#page=186

[原始记录与字段证据](references/sources.json)

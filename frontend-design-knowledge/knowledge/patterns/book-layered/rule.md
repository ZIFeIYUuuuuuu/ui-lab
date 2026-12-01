# 重叠与前后层

可让表面跨越背景分区，借遮罩和重叠保持层级。

## 适用情境与理由

核对 card、drawer、gallery 的视觉分组及表面关系。

可让表面跨越背景分区，借遮罩和重叠保持层级。

## 实现与取舍

**MUST**　可让表面跨越背景分区，借遮罩和重叠保持层级。

**SHOULD**　卡片跨过上下色面，以白色边缘保留与背景的分离。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

表面完全退到下一分区，失去对上方对象的连接。

焦点、点击区和关键内容仍需完整。

## 操作与参数

本地工程示例：展开跨区卡片。卡片跨过上下色面，以白色边缘保留与背景的分离。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [pattern/book-layered/recommended](examples/recommended/index.html)　卡片跨过上下色面，以白色边缘保留与背景的分离。
- [pattern/book-layered/avoid](examples/avoid/index.html)　表面完全退到下一分区，失去对上方对象的连接。
- [pattern/book-layered/comparison](examples/comparison/index.html)　展开跨区卡片

## 复验

1. 打开推荐案例，展开跨区卡片。
2. 在反例上重复相同操作，检查是否出现以下现象：表面完全退到下一分区，失去对上方对象的连接。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-drawer-layering

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--book-layered/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 170 · local-book:refactoring-ui-book#page=185
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 171 · local-book:refactoring-ui-book#page=186
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175

[原始记录与字段证据](references/sources.json)

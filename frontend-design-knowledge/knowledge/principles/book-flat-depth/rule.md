# 用相邻色面或硬边表达深度

明暗对照可表现前后和嵌入；平面风格可用短垂直硬阴影。

## 适用情境与理由

低装饰卡片、列表和浅浮层

虚拟表面之间仍然需要可辨关系。

## 实现与取舍

**MUST**　明暗对照可表现前后和嵌入；平面风格可用短垂直硬阴影。

**SHOULD**　通过相邻色面和短硬边表示高程，按下时物体落向底边。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

按压前后只改变文本，平面缺少相对位置线索。

深色主题要用真实对比验证，不能简单反转规则

## 操作与参数

本地工程示例：按下硬边按钮。通过相邻色面和短硬边表示高程，按下时物体落向底边。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/book-flat-depth/recommended](examples/recommended/index.html)　通过相邻色面和短硬边表示高程，按下时物体落向底边。
- [principle/book-flat-depth/avoid](examples/avoid/index.html)　按压前后只改变文本，平面缺少相对位置线索。
- [principle/book-flat-depth/comparison](examples/comparison/index.html)　按下硬边按钮

## 复验

1. 打开推荐案例，按下硬边按钮。
2. 在反例上重复相同操作，检查是否出现以下现象：按压前后只改变文本，平面缺少相对位置线索。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-card-spacing-depth、recipe/book-drawer-layering、recipe/book-input-inset

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-flat-depth/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183

[原始记录与字段证据](references/sources.json)

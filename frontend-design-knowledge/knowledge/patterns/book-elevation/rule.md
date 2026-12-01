# 相对高程

按承载层的责任设置扩散影和近影；平面语言可用色面和硬边。

## 适用情境与理由

核对 button、card、dialog、drawer、tooltip、dropdown、select 的视觉分组及表面关系。

按承载层的责任设置扩散影和近影；平面语言可用色面和硬边。

## 实现与取舍

**MUST**　按承载层的责任设置扩散影和近影；平面语言可用色面和硬边。

**SHOULD**　接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

抬起与放下使用同一投影，凹槽的光向与物体矛盾。

不要把阴影预设直接当 DOM 层叠关系。

## 操作与参数

本地工程示例：抬起或放下印章。接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [pattern/book-elevation/recommended](examples/recommended/index.html)　接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。
- [pattern/book-elevation/avoid](examples/avoid/index.html)　抬起与放下使用同一投影，凹槽的光向与物体矛盾。
- [pattern/book-elevation/comparison](examples/comparison/index.html)　抬起或放下印章

## 复验

1. 打开推荐案例，抬起或放下印章。
2. 在反例上重复相同操作，检查是否出现以下现象：抬起与放下使用同一投影，凹槽的光向与物体矛盾。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-card-spacing-depth、recipe/book-dialog-elevation、recipe/book-drawer-layering

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--book-elevation/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183

[原始记录与字段证据](references/sources.json)

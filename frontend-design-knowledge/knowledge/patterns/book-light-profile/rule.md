# 凸起与嵌入剖面

以同一光向排列上缘高光、下方投影和内侧凹陷线索。

## 适用情境与理由

核对 input、button、checkbox 的视觉分组及表面关系。

以同一光向排列上缘高光、下方投影和内侧凹陷线索。

## 实现与取舍

**MUST**　以同一光向排列上缘高光、下方投影和内侧凹陷线索。

**SHOULD**　接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

抬起与放下使用同一投影，凹槽的光向与物体矛盾。

维持输入边界、焦点与失效状态的独立提示。

## 操作与参数

本地工程示例：抬起或放下印章。接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [pattern/book-light-profile/recommended](examples/recommended/index.html)　接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。
- [pattern/book-light-profile/avoid](examples/avoid/index.html)　抬起与放下使用同一投影，凹槽的光向与物体矛盾。
- [pattern/book-light-profile/comparison](examples/comparison/index.html)　抬起或放下印章

## 复验

1. 打开推荐案例，抬起或放下印章。
2. 在反例上重复相同操作，检查是否出现以下现象：抬起与放下使用同一投影，凹槽的光向与物体矛盾。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-input-inset

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--book-light-profile/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 150 · local-book:refactoring-ui-book#page=164
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 155 · local-book:refactoring-ui-book#page=169
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 157 · local-book:refactoring-ui-book#page=171
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183

[原始记录与字段证据](references/sources.json)

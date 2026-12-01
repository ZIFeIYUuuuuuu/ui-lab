# 阴影要与相对高程一致

按钮、Dropdown、模态和拖起条目采用不同的层次，按下可降层。

## 适用情境与理由

多个表面及浮层同时存在

阴影帮助表达谁在前面以及状态变化。

## 实现与取舍

**MUST**　按钮、Dropdown、模态和拖起条目采用不同的层次，按下可降层。

**SHOULD**　接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

抬起与放下使用同一投影，凹槽的光向与物体矛盾。

书中五级是示例；视觉高程不自动改变 z-index 和语义

## 操作与参数

本地工程示例：抬起或放下印章。接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/book-elevation/recommended](examples/recommended/index.html)　接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。
- [principle/book-elevation/avoid](examples/avoid/index.html)　抬起与放下使用同一投影，凹槽的光向与物体矛盾。
- [principle/book-elevation/comparison](examples/comparison/index.html)　抬起或放下印章

## 复验

1. 打开推荐案例，抬起或放下印章。
2. 在反例上重复相同操作，检查是否出现以下现象：抬起与放下使用同一投影，凹槽的光向与物体矛盾。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-dialog-elevation、recipe/book-drawer-layering

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-elevation/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175

[原始记录与字段证据](references/sources.json)

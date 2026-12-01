# 分别调节接触阴影和扩散投影

近边较暗较紧，较远投影更柔和；高层表面可减弱甚至省去紧层。

## 适用情境与理由

需要清楚高程级差的组件

独立调整两个层次可保留边缘和空间感。

## 实现与取舍

**MUST**　近边较暗较紧，较远投影更柔和；高层表面可减弱甚至省去紧层。

**SHOULD**　接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

抬起与放下使用同一投影，凹槽的光向与物体矛盾。

平面语言或大列表应验证外观和渲染成本

## 操作与参数

本地工程示例：抬起或放下印章。接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/book-two-shadows/recommended](examples/recommended/index.html)　接触影贴近物体，抬起后扩散影增大，受光面和凹槽保持一致光向。
- [principle/book-two-shadows/avoid](examples/avoid/index.html)　抬起与放下使用同一投影，凹槽的光向与物体矛盾。
- [principle/book-two-shadows/comparison](examples/comparison/index.html)　抬起或放下印章

## 复验

1. 打开推荐案例，抬起或放下印章。
2. 在反例上重复相同操作，检查是否出现以下现象：抬起与放下使用同一投影，凹槽的光向与物体矛盾。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-dialog-elevation

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-two-shadows/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181

[原始记录与字段证据](references/sources.json)

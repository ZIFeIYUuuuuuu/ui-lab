# 用实际帧数据检查布局与绘制

作者讨论 transform、opacity 与掉帧案例，指出页面繁重时必须考虑主线程负载。

## 适用情境与理由

同时发生页面加载或多个可见预览时

作者讨论 transform、opacity 与掉帧案例，指出页面繁重时必须考虑主线程负载。

## 实现与取舍

**MUST**　先测长任务和帧间隔，再减小布局读写范围，针对硬件与浏览器验证。

**SHOULD**　使用原生滚动，采样实际 rAF 间隔检查长帧。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

计算样式出现 transform 就把流畅度标记为通过。 滚动时交错读写每一行的尺寸，观察当前设备上的间隔变化。

仅修改属性名不保证合成，复杂裁切仍可能带来绘制开销。

## 操作与参数

本地工程示例：滚动长列表并记录帧间隔。使用原生滚动，采样实际 rAF 间隔检查长帧。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [technique/map-emil-great-animations-6/recommended](examples/recommended/index.html)　使用原生滚动，采样实际 rAF 间隔检查长帧。
- [technique/map-emil-great-animations-6/avoid](examples/avoid/index.html)　滚动时交错读写每一行的尺寸，观察当前设备上的间隔变化。
- [technique/map-emil-great-animations-6/comparison](examples/comparison/index.html)　滚动长列表并记录帧间隔

## 复验

1. 打开推荐案例，滚动长列表并记录帧间隔。
2. 在反例上重复相同操作，检查是否出现以下现象：滚动时交错读写每一行的尺寸，观察当前设备上的间隔变化。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/technique--map-emil-great-animations-6/results.json)

## 来源与定位

- Emil Kowalski · Great animations are performant · https://emilkowal.ski/ui/great-animations#great-animations-are-performant

[原始记录与字段证据](references/sources.json)

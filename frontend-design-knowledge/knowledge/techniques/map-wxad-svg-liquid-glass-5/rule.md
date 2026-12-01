# 在采用复杂滤镜前评估回退

作者记录 SVG 折射模拟的兼容、像素锯齿和尺寸变化计算成本。

## 适用情境与理由

考虑加入复杂光学效果或过滤器时

作者记录 SVG 折射模拟的兼容、像素锯齿和尺寸变化计算成本。

## 实现与取舍

**MUST**　从支持检测、静态背景、可读性和低性能设备体验倒推是否采用。

**SHOULD**　用 SVG 位移滤镜处理局部装饰层，支持检测和开关共同决定回退；标签拥有独立可读表面。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

正文的文字和主要操作依赖滤镜才能读清。 把文字一同放进滤镜，关闭效果后仍用透明文字底板。

复杂滤镜的视觉辨识度伴随绘制和兼容成本。

## 操作与参数

本地工程示例：切换 SVG 滤镜和静态回退。用 SVG 位移滤镜处理局部装饰层，支持检测和开关共同决定回退；标签拥有独立可读表面。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 启用位移滤镜　初始已选

## 可运行实例

- [technique/map-wxad-svg-liquid-glass-5/recommended](examples/recommended/index.html)　用 SVG 位移滤镜处理局部装饰层，支持检测和开关共同决定回退；标签拥有独立可读表面。
- [technique/map-wxad-svg-liquid-glass-5/avoid](examples/avoid/index.html)　把文字一同放进滤镜，关闭效果后仍用透明文字底板。
- [technique/map-wxad-svg-liquid-glass-5/comparison](examples/comparison/index.html)　切换 SVG 滤镜和静态回退

## 复验

1. 打开推荐案例，切换 SVG 滤镜和静态回退。
2. 在反例上重复相同操作，检查是否出现以下现象：把文字一同放进滤镜，关闭效果后仍用透明文字底板。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/technique--map-wxad-svg-liquid-glass-5/results.json)

## 来源与定位

- Aragakey. · 相关问题 · https://wxad.design/abc/svg-liquid-glass#%E7%9B%B8%E5%85%B3%E9%97%AE%E9%A2%98

[原始记录与字段证据](references/sources.json)

# 比较图保持像素空间一致

作者使用裁切改变比较图的可见比例，避免上下图各自缩放或重新排版。

## 适用情境与理由

前后对照需要共享同一个坐标系时

作者使用裁切改变比较图的可见比例，避免上下图各自缩放或重新排版。

## 实现与取舍

**MUST**　重合相同比例的媒体层，让滑块值控制裁切而语义仍由独立值表达。

**SHOULD**　两层图像始终使用相同坐标，裁切宽度仅决定可见部分。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

两张来源图的取景不同却允许用户把位移解读为真实变化。 上层图像随遮罩缩放，轮廓在分界线处无法对齐。

重叠要求图片配准，也会新增绘制与辅助输入设计。

## 操作与参数

本地工程示例：移动图像对比线。两层图像始终使用相同坐标，裁切宽度仅决定可见部分。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 揭示比例 50%　0–100，步长 1，初值 50

## 可运行实例

- [technique/map-emil-the-magic-of-clip-path-4/recommended](examples/recommended/index.html)　两层图像始终使用相同坐标，裁切宽度仅决定可见部分。
- [technique/map-emil-the-magic-of-clip-path-4/avoid](examples/avoid/index.html)　上层图像随遮罩缩放，轮廓在分界线处无法对齐。
- [technique/map-emil-the-magic-of-clip-path-4/comparison](examples/comparison/index.html)　移动图像对比线

## 复验

1. 打开推荐案例，移动图像对比线。
2. 在反例上重复相同操作，检查是否出现以下现象：上层图像随遮罩缩放，轮廓在分界线处无法对齐。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/technique--map-emil-the-magic-of-clip-path-4/results.json)

移植图像示例时需一并提供 [肖像文件](/grace-hopper.jpg)。

## 来源与定位

- Emil Kowalski · Comparison Sliders · https://emilkowal.ski/ui/the-magic-of-clip-path#comparison-sliders

[原始记录与字段证据](references/sources.json)

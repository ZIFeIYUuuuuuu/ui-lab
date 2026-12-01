# 放大后仍是同一个可操作对象

活动用可追踪秒针连接时钟与放大后的照片转盘，强调用户仍在操纵原对象。

## 适用情境与理由

视图变换但操作对象和方向需要保持时

保留稳定视觉标识和输入方向，先测试快速反向和回到概览。

## 实现与取舍

**MUST**　保留稳定视觉标识和输入方向，先测试快速反向和回到概览。

**SHOULD**　保留同一按钮和图像节点，从当前位置调整宽度、裁切并允许反向输入。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

进入详情后突然反转手势方向，用明显相同的外壳暗示行为不变。 重新挂载图像并切换裁切中心，难以追踪同一对象。

共享身份要求布局源可测量，并给触控拖拽留出空间。

## 操作与参数

本地工程示例：放大或缩回同一张肖像。保留同一按钮和图像节点，从当前位置调整宽度、裁切并允许反向输入。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-wxad12-3/recommended](examples/recommended/index.html)　保留同一按钮和图像节点，从当前位置调整宽度、裁切并允许反向输入。
- [principle/map-wxad-wxad12-3/avoid](examples/avoid/index.html)　重新挂载图像并切换裁切中心，难以追踪同一对象。
- [principle/map-wxad-wxad12-3/comparison](examples/comparison/index.html)　放大或缩回同一张肖像

## 复验

1. 打开推荐案例，放大或缩回同一张肖像。
2. 在反例上重复相同操作，检查是否出现以下现象：重新挂载图像并切换裁切中心，难以追踪同一对象。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-wxad12-3/results.json)

移植图像示例时需一并提供 [肖像文件](/grace-hopper.jpg)。

## 来源与定位

- Aragakey. · 时钟转盘 · https://wxad.design/abc/wxad12#%E6%97%B6%E9%92%9F%E8%BD%AC%E7%9B%98

[原始记录与字段证据](references/sources.json)

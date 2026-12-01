# 卡片到详情保持图像身份

案例分别变换背景、图片容器、图片和蒙版，让不同裁切比例的缩略图仍能连续过渡。

## 适用情境与理由

图片卡片变成详情且起止有可靠几何位置时

测量裁切、位移和比例，分离视觉层和交互焦点，关闭时也检查归位。

## 实现与取舍

**MUST**　测量裁切、位移和比例，分离视觉层和交互焦点，关闭时也检查归位。

**SHOULD**　保留同一按钮和图像节点，从当前位置调整宽度、裁切并允许反向输入。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

过滤掉原卡片后仍用旧矩形当作关闭目标。 重新挂载图像并切换裁切中心，难以追踪同一对象。

多层几何运算增加维护成本，视口变化或源项卸载要有回退。

## 操作与参数

本地工程示例：放大或缩回同一张肖像。保留同一按钮和图像节点，从当前位置调整宽度、裁切并允许反向输入。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-wxad-21/recommended](examples/recommended/index.html)　保留同一按钮和图像节点，从当前位置调整宽度、裁切并允许反向输入。
- [principle/map-wxad-wxad-21/avoid](examples/avoid/index.html)　重新挂载图像并切换裁切中心，难以追踪同一对象。
- [principle/map-wxad-wxad-21/comparison](examples/comparison/index.html)　放大或缩回同一张肖像

## 复验

1. 打开推荐案例，放大或缩回同一张肖像。
2. 在反例上重复相同操作，检查是否出现以下现象：重新挂载图像并切换裁切中心，难以追踪同一对象。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-wxad-21/results.json)

移植图像示例时需一并提供 [肖像文件](/grace-hopper.jpg)。

## 来源与定位

- Aragakey. · 容器放大 · https://wxad.design/abc/wxad#%E5%AE%B9%E5%99%A8%E6%94%BE%E5%A4%A7

[原始记录与字段证据](references/sources.json)

# 同一索引共享运动面

同一转轮里有很多同行文字，一项项单独驱动变换，会重复算出实际相同的位移。

## 实现从哪里入手

约定每个索引的单位和读序，按列或轨道复用一个运动面。需要辅助技术阅读的文本可保持静止，视觉层单独表现循环。以真实节点和帧间隔确认工作量减少。

## 适用边界

比例字、换行或双向文本条件下不宜直接沿用轨道假设。

## 在样例中找这条线索

点击目录缩略图，再滑动主图，核对当前图和缩略索引。

- [`technique/map-wxad-wxad11-5/recommended`](examples/recommended/index.html)。点击目录缩略图，再滑动主图，核对当前图和缩略索引。
- [`technique/map-wxad-wxad11-5/avoid`](examples/avoid/index.html)。禁用滑动转场使索引的变化直接跳变。
- [`technique/map-wxad-wxad11-5/comparison`](examples/comparison/index.html)。点击目录缩略图，再滑动主图，核对当前图和缩略索引。 对照观察：禁用滑动转场使索引的变化直接跳变。

## 迁移后的复验

证明轨道合并对应列索引，并报告变换数量与读序。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/technique--map-wxad-wxad11-5/results.json)

## 来源

- Aragakey. · 多个转盘 · [原文位置](https://wxad.design/abc/wxad11#%E5%A4%9A%E4%B8%AA%E8%BD%AC%E7%9B%98)

[原始记录与字段证据](references/sources.json)

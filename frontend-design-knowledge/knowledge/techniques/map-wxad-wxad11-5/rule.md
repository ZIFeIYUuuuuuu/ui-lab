# 同一索引共享运动面

案例按相同字符索引组织同心轨道，减少需要单独运动的元素数量。

## 适用情境与理由

文本列共享索引且使用等宽字符时

案例按相同字符索引组织同心轨道，减少需要单独运动的元素数量。

## 实现与取舍

**MUST**　先固定量纲和读序，仅将视觉层按列组合；测量每帧开销。

**SHOULD**　四个等宽字符串按字符索引分成三条轨道，每条轨道只更新一次 transform，同时保留线性读序。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

对动态混排富文本逐字符强制使用同一角宽。 将十二个字符各自作为运动面，方向与时长不变但独立变换数量增加。

比例字、换行或双向文本条件下不宜直接沿用轨道假设。

## 操作与参数

本地工程示例：旋转相同字符索引的轨道。四个等宽字符串按字符索引分成三条轨道，每条轨道只更新一次 transform，同时保留线性读序。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [technique/map-wxad-wxad11-5/recommended](examples/recommended/index.html)　四个等宽字符串按字符索引分成三条轨道，每条轨道只更新一次 transform，同时保留线性读序。
- [technique/map-wxad-wxad11-5/avoid](examples/avoid/index.html)　将十二个字符各自作为运动面，方向与时长不变但独立变换数量增加。
- [technique/map-wxad-wxad11-5/comparison](examples/comparison/index.html)　旋转相同字符索引的轨道

## 复验

1. 打开推荐案例，旋转相同字符索引的轨道。
2. 在反例上重复相同操作，检查是否出现以下现象：将十二个字符各自作为运动面，方向与时长不变但独立变换数量增加。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/technique--map-wxad-wxad11-5/results.json)

## 来源与定位

- Aragakey. · 多个转盘 · https://wxad.design/abc/wxad11#%E5%A4%9A%E4%B8%AA%E8%BD%AC%E7%9B%98

[原始记录与字段证据](references/sources.json)

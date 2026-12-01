# 浮层避让容器边界

作者显示浮层翻转主轴、沿另一轴偏移，箭头同步回指目标。

## 适用情境与理由

贴近视口和滚动容器边缘的临时浮层

用实际落点决定 transform-origin，箭头和内容采用同一定位结果。

## 实现与取舍

**MUST**　用实际落点决定 transform-origin，箭头和内容采用同一定位结果。

**SHOULD**　移动触发对象并检查自动翻转后的箭头和实际落点。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

使用触发器的固定下方位置，窄屏把主要动作截断。 在同一边界条件下使用固定定位方向。

浮层切侧时若运动强调过强会显得跳动，复杂容器需真实测试。

## 操作与参数

本地工程示例：靠近边界打开浮层。移动触发对象并检查自动翻转后的箭头和实际落点。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-spross-4/recommended](examples/recommended/index.html)　移动触发对象并检查自动翻转后的箭头和实际落点。
- [principle/map-wxad-spross-4/avoid](examples/avoid/index.html)　在同一边界条件下使用固定定位方向。
- [principle/map-wxad-spross-4/comparison](examples/comparison/index.html)　靠近边界打开浮层

## 复验

1. 打开推荐案例，靠近边界打开浮层。
2. 在反例上重复相同操作，检查是否出现以下现象：在同一边界条件下使用固定定位方向。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-spross-4/results.json)

## 来源与定位

- Aragakey. · 自动翻转与偏移 · https://wxad.design/abc/spross#%E8%87%AA%E5%8A%A8%E7%BF%BB%E8%BD%AC%E4%B8%8E%E5%81%8F%E7%A7%BB

[原始记录与字段证据](references/sources.json)

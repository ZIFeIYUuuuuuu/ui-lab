# 切换时改变环形轨迹速度

作者让连续旋转在切页时短暂加速并回到匀速，以表现光线流转。

## 适用情境与理由

背景运动已经存在且切换需要给出轻量视觉回应时

保持旋转相位连续，平滑调整角速度；减弱动态时将状态显示降为静态。

## 实现与取舍

**MUST**　保持旋转相位连续，平滑调整角速度；减弱动态时将状态显示降为静态。

**SHOULD**　环形轨道保持同一动画实例，切页后短暂加速再恢复。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

把内容加载结果只编码进无止境加速的装饰背景。 每次切页销毁并重新播放轨道动画，相位跳回起点。

持续运动消耗绘制资源，颜色和速度同时突变时主体更难识别。

## 操作与参数

本地工程示例：切换下一页。环形轨道保持同一动画实例，切页后短暂加速再恢复。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-conic-gradient-6/recommended](examples/recommended/index.html)　环形轨道保持同一动画实例，切页后短暂加速再恢复。
- [principle/map-wxad-conic-gradient-6/avoid](examples/avoid/index.html)　每次切页销毁并重新播放轨道动画，相位跳回起点。
- [principle/map-wxad-conic-gradient-6/comparison](examples/comparison/index.html)　切换下一页

## 复验

1. 打开推荐案例，切换下一页。
2. 在反例上重复相同操作，检查是否出现以下现象：每次切页销毁并重新播放轨道动画，相位跳回起点。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-conic-gradient-6/results.json)

## 来源与定位

- Aragakey. · 如何加速和切换 · https://wxad.design/abc/conic-gradient#%E5%A6%82%E4%BD%95%E5%8A%A0%E9%80%9F%E5%92%8C%E5%88%87%E6%8D%A2

[原始记录与字段证据](references/sources.json)

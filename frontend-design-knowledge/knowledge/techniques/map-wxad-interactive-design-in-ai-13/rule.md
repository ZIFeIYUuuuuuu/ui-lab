# 用慢放定位状态衔接失败

作者以录屏慢放找出跳帧、时序错位和关键帧的状态断层。

## 适用情境与理由

交互在正常速度下只能感到模糊的不自然时

作者以录屏慢放找出跳帧、时序错位和关键帧的状态断层。

## 实现与取舍

**MUST**　从同一操作起点拍开始、途中和结束，标注用户输入时间并检查计算样式。

**SHOULD**　以当前帧为起点反向，记录输入时刻、途中与收尾处的几何位置。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

只对比打开后的静止画面，直接认定快速反向也能顺畅。 每次反向先瞬移回端点；慢放后可在采样记录中找到断点。

单帧截图缺少时间证据，录屏还需保留设备和视口信息。

## 操作与参数

本地工程示例：慢放并采样实际过渡。以当前帧为起点反向，记录输入时刻、途中与收尾处的几何位置。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 慢放　初始未选

## 可运行实例

- [technique/map-wxad-interactive-design-in-ai-13/recommended](examples/recommended/index.html)　以当前帧为起点反向，记录输入时刻、途中与收尾处的几何位置。
- [technique/map-wxad-interactive-design-in-ai-13/avoid](examples/avoid/index.html)　每次反向先瞬移回端点；慢放后可在采样记录中找到断点。
- [technique/map-wxad-interactive-design-in-ai-13/comparison](examples/comparison/index.html)　慢放并采样实际过渡

## 复验

1. 打开推荐案例，慢放并采样实际过渡。
2. 在反例上重复相同操作，检查是否出现以下现象：每次反向先瞬移回端点；慢放后可在采样记录中找到断点。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/technique--map-wxad-interactive-design-in-ai-13/results.json)

## 来源与定位

- Aragakey. · 1. 用录屏的方式调试 · https://wxad.design/abc/interactive-design-in-ai#1-%E7%94%A8%E5%BD%95%E5%B1%8F%E7%9A%84%E6%96%B9%E5%BC%8F%E8%B0%83%E8%AF%95

[原始记录与字段证据](references/sources.json)

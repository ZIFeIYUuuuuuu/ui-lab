# 用慢放定位状态衔接失败

一般速度看起来顺滑的展开动画，在紧接着反向时可能丢掉一帧位置。肉眼只捕捉到一次抖动。

## 实现从哪里入手

以相同触发时刻对齐两段回放，暂停在开始、反向和到达终点三个位置。把视觉位置、计算样式和最后输入记在一起，才能定位断点是旧终点覆盖还是测量错误。

## 适用边界

单帧截图缺少时间证据，录屏还需保留设备和视口信息。

## 在样例中找这条线索

在检查板进出过程中迅速反向切换，并打开慢放；读取浏览器中面板移动的样本。

- [`technique/map-wxad-interactive-design-in-ai-13/recommended`](examples/recommended/index.html)。在检查板进出过程中迅速反向切换，并打开慢放；读取浏览器中面板移动的样本。
- [`technique/map-wxad-interactive-design-in-ai-13/avoid`](examples/avoid/index.html)。反向操作重新挂载检查板，导致未完成的行程回到起始位置。
- [`technique/map-wxad-interactive-design-in-ai-13/comparison`](examples/comparison/index.html)。在检查板进出过程中迅速反向切换，并打开慢放；读取浏览器中面板移动的样本。 对照观察：反向操作重新挂载检查板，导致未完成的行程回到起始位置。

## 迁移后的复验

慢放要看到状态承接失败的位置，明确捕获输入时间与实际样式。

## 相关规则与源码

[过渡中保持继续操作的能力](#/knowledge/principle/map-wxad-making-fluid-interfaces-3) · [过渡允许即时反向输入](#/knowledge/technique/map-emil-great-animations-7) · [用快速往返动作评审 A/B](#/knowledge/principle/map-emil-train-your-judgement-9)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Aragakey. · 1. 用录屏的方式调试 · [原文位置](https://wxad.design/abc/interactive-design-in-ai#1-%E7%94%A8%E5%BD%95%E5%B1%8F%E7%9A%84%E6%96%B9%E5%BC%8F%E8%B0%83%E8%AF%95)

[原始记录与字段证据](references/sources.json)

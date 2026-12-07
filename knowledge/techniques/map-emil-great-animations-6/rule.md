# 两段动画都记下 58 帧，浏览器花的力气一样吗？

按“记录一秒帧间隔”，先看写着“排印”的小块。它在两版里都左右往返，走的也是同一条正弦轨迹。等它停下，图上每一个样本才出现。横轴是从开始起经过的毫秒数，纵轴是这次回调距离上一次有多久。第一点还包括点击后等待首个回调的时间。

## 换一种搬法

一版每次只写 translateX。另一版每帧修改左外边距，紧接着用 getBoundingClientRect() 读取几何信息。后一个写法很容易出现在“挪一下，量量现在到了哪里”的代码里。可在新的尺寸、位置算好之前，浏览器交不出这次读取要的答案。

这次在桌面 Chrome、960 × 760 的独立示例中各跑了一次，两边都得到 58 个回调样本。通过 Chrome 的页面性能计数器，从点击前取样，到结果出现后再取样，布局次数分别增加了 88 次和 145 次；累计布局耗时约为 3.1 和 10.3 毫秒。取样窗口也包括按钮和结果图的更新。这些是两次整页运行的记录，不能把差值精确分账给某一行代码。

## 先看峰，再查峰里的工作

把鼠标放到曲线较高的一点，只能读到那两次回调隔了多久。要指认一次具体卡顿，应在 Performance 时间线上找到对应时段，查脚本、Layout 和 Paint 各自占了多少。这个小样本里，更多的布局工作尚未体现为更少的回调；换成长内容或更忙的页面，还有多少余量，需要在那里再量一次。

## 动手比较

[`technique/map-emil-great-animations-6/recommended`](examples/recommended/index.html) · [`technique/map-emil-great-animations-6/avoid`](examples/avoid/index.html) · [`technique/map-emil-great-animations-6/comparison`](examples/comparison/index.html)

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/technique--map-emil-great-animations-6/results.json)

## 来源

- Emil Kowalski · Great animations are performant · [原文位置](https://emilkowal.ski/ui/great-animations#great-animations-are-performant)

[原始记录与字段证据](references/sources.json)

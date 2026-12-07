# 在采用复杂滤镜前评估回退

玻璃效果在作者设备上漂亮，换到低预算设备或滤镜失效的浏览器，文字可能直接落在花纹上。

## 实现从哪里入手

先设计稳定的实色或半透明表面，再为支持时渐进启用滤镜。对照定位内容、文字对比与滚动成本。允许关闭效果，避免让背景处理变成读内容的前置条件。

## 适用边界

复杂滤镜的视觉辨识度伴随绘制和兼容成本。

## 在样例中找这条线索

移动指针观察玻璃折射，关闭滤镜后检查同一条签收状态。

- [`technique/map-wxad-svg-liquid-glass-5/recommended`](examples/recommended/index.html)。移动指针观察玻璃折射，关闭滤镜后检查同一条签收状态。
- [`technique/map-wxad-svg-liquid-glass-5/avoid`](examples/avoid/index.html)。静态回退缺少承托面，文案与背景接近。
- [`technique/map-wxad-svg-liquid-glass-5/comparison`](examples/comparison/index.html)。移动指针观察玻璃折射，关闭滤镜后检查同一条签收状态。 对照观察：静态回退缺少承托面，文案与背景接近。

## 迁移后的复验

切换不支持或低预算路径，验证静态可读性且保留信息。


## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/technique--map-wxad-svg-liquid-glass-5/results.json)

## 来源

- Aragakey. · 相关问题 · [原文位置](https://wxad.design/abc/svg-liquid-glass#%E7%9B%B8%E5%85%B3%E9%97%AE%E9%A2%98)

[原始记录与字段证据](references/sources.json)

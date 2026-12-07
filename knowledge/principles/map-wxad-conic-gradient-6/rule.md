# 切换时改变环形轨迹速度

切换专辑页时，背景光环还在转。如果它每次都闪回起始角度，用户会先注意到那一下跳变。

## 迁移前先弄清它解决什么

把光环连续的相位和当前转速分别管理。切页时只修改转速，经过短窗口后回到常速，快速切页则更新同一窗口。页码或标题负责说明当前内容。停掉装饰运动仍应看得懂页面。

## 适用边界

持续运动消耗绘制资源，颜色和速度同时突变时主体更难识别。

## 在样例中找这条线索

切换印刷批次时观察环形标记短暂加速，再回到平时的节奏。

- [`principle/map-wxad-conic-gradient-6/recommended`](examples/recommended/index.html)。切换印刷批次时观察环形标记短暂加速，再回到平时的节奏。
- [`principle/map-wxad-conic-gradient-6/avoid`](examples/avoid/index.html)。批次变化前后始终保持同一速度。
- [`principle/map-wxad-conic-gradient-6/comparison`](examples/comparison/index.html)。切换印刷批次时观察环形标记短暂加速，再回到平时的节奏。 对照观察：批次变化前后始终保持同一速度。

## 迁移后的复验

用连续相位验证切页加速，补观察速度回落和减少动态。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-wxad-conic-gradient-6/results.json)

## 来源

- Aragakey. · 如何加速和切换 · [原文位置](https://wxad.design/abc/conic-gradient#%E5%A6%82%E4%BD%95%E5%8A%A0%E9%80%9F%E5%92%8C%E5%88%87%E6%8D%A2)

[原始记录与字段证据](references/sources.json)

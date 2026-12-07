# 从一个交互手法提炼完整取舍

一组相邻按钮共用悬浮底色看起来顺手，但把同一效果搬到分组边界和危险动作上，反馈就容易误导。

## 迁移前先弄清它解决什么

用组内移动、跨组、离开和键盘激活四种动作看同一个手法。组内共享视觉层，孤立动作保持独立。把可复用的构造与例外一起记录到规则中。

## 适用边界

一致性带来可预期，也可能过拟合既往的组件。

## 打开对应实例

切换同文档与独立任务的工作条件，选择目标工具并检查组间距离。

- [`principle/map-wxad-quality-of-ui-4/recommended`](examples/recommended/index.html)。切换同文档与独立任务的工作条件，选择目标工具并检查组间距离。
- [`principle/map-wxad-quality-of-ui-4/avoid`](examples/avoid/index.html)。同组与独立任务始终压缩相邻。
- [`principle/map-wxad-quality-of-ui-4/comparison`](examples/comparison/index.html)。切换同文档与独立任务的工作条件，选择目标工具并检查组间距离。 对照观察：同组与独立任务始终压缩相邻。

## 把验收条件带回业务

同一手法要覆盖共享组和例外组，并明确何时选普通 hover。

## 相关规则与源码

[HoverFill 悬浮填充](#/knowledge/interaction/hover-fill) · [CSS 伪元素悬停过渡](#/knowledge/interaction/css-hover-fill) · [同组目标共用一个 HoverFill](#/knowledge/pattern/map-wxad-springen-6) · [主次清晰的工具栏按钮](#/knowledge/recipe/toolbar-button)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DesignDecisions](../../shared/quality-scenarios/DesignDecisions.jsx)

## 来源

- Aragakey. · 完整化 · [原文位置](https://wxad.design/abc/quality-of-ui#%E5%AE%8C%E6%95%B4%E5%8C%96)

[原始记录与字段证据](references/sources.json)

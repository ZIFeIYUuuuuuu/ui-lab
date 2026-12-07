# 主次清晰的工具栏按钮

文档工具栏同时有格式项和发布入口，所有按钮重量相同，发布被一行图标淹没。

## 把规则落到组件

给当前任务的主要命令保留固定位和清楚文案。同组次要动作可以共用一块移动底色，危险或独立命令留在组外。复验时包括键盘聚焦和窄宽收拢。

## 适用边界

只在同级次要操作间共享背景。避免把不同风险级别的操作编组。

## 在样例中找这条线索

用方向键移动工具栏焦点，执行预览、保存和发布。

- [`recipe/toolbar-button/recommended`](examples/recommended/index.html)。用方向键移动工具栏焦点，执行预览、保存和发布。
- [`recipe/toolbar-button/avoid`](examples/avoid/index.html)。次要工具也获得主操作的视觉重量。
- [`recipe/toolbar-button/comparison`](examples/comparison/index.html)。用方向键移动工具栏焦点，执行预览、保存和发布。 对照观察：次要工具也获得主操作的视觉重量。

## 迁移后的复验

在窄工具栏上保持主命令独立且稳定，边界内才出现共用底层。

## 相关规则与源码

[操作的视觉层级](#/knowledge/principle/action-hierarchy) · [HoverFill 悬浮填充](#/knowledge/interaction/hover-fill) · [CSS 伪元素悬停过渡](#/knowledge/interaction/css-hover-fill) · [从一个交互手法提炼完整取舍](#/knowledge/principle/map-wxad-quality-of-ui-4) · [同组目标共用一个 HoverFill](#/knowledge/pattern/map-wxad-springen-6)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/recipe--toolbar-button/results.json)

## 来源

- Adam Wathan & Steve Schoger · 1. Use color and weight to create hierarchy instead of size · [原文位置](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)
- Adam Wathan & Steve Schoger · 7. Not every button needs a background color · [原文位置](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)
- Aragakey. · 悬浮填充 HoverFill · [原文位置](https://wxad.design/abc/springen#%E6%82%AC%E6%B5%AE%E5%A1%AB%E5%85%85-hoverfill)
- Aragakey. · 共享背景 · [原文位置](https://wxad.design/abc/springen#%E5%85%B1%E4%BA%AB%E8%83%8C%E6%99%AF)
- Aragakey. · 作为轻量卡片 · [原文位置](https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E5%8D%A1%E7%89%87)
- Aragakey. · 作为轻量输入框 · [原文位置](https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E8%BE%93%E5%85%A5%E6%A1%86)
- Aragakey. · 标签页 Tabs · [原文位置](https://wxad.design/abc/springen#%E6%A0%87%E7%AD%BE%E9%A1%B5-tabs)

[原始记录与字段证据](references/sources.json)

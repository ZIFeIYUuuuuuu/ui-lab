# 同组目标共用一个 HoverFill

三个同组按钮每个都带自有 hover 背景，从一项挪到相邻项时会看到两块同时淡入淡出。

## 模式如何工作

把高亮作为同组唯一的一层，记录目标的实际几何位置。焦点和当前态各有独立样式。进入、组内位移与离组采用不同的响应，禁用项不参加移动。

## 适用边界

自动按 DOM 邻近分组会误合并，移出整组与跨项切换要分开。

## 试出两种做法的差别

用方向键在工序间切换，查看同一指示条滑到当前项。

- [`pattern/map-wxad-springen-6/recommended`](examples/recommended/index.html)。用方向键在工序间切换，查看同一指示条滑到当前项。
- [`pattern/map-wxad-springen-6/avoid`](examples/avoid/index.html)。选择仍然生效，指示条直接跳到新位置。
- [`pattern/map-wxad-springen-6/comparison`](examples/comparison/index.html)。用方向键在工序间切换，查看同一指示条滑到当前项。 对照观察：选择仍然生效，指示条直接跳到新位置。

## 这次在页面上核对什么

比较组内跟随与组外焦点，保持唯一背景层。

## 相关规则与源码

[HoverFill 悬浮填充](#/knowledge/interaction/hover-fill) · [CSS 伪元素悬停过渡](#/knowledge/interaction/css-hover-fill) · [从一个交互手法提炼完整取舍](#/knowledge/principle/map-wxad-quality-of-ui-4) · [主次清晰的工具栏按钮](#/knowledge/recipe/toolbar-button)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DesignDecisions](../../shared/quality-scenarios/DesignDecisions.jsx)

## 来源

- Aragakey. · 共享背景 · [原文位置](https://wxad.design/abc/springen#%E5%85%B1%E4%BA%AB%E8%83%8C%E6%99%AF)

[原始记录与字段证据](references/sources.json)

# 让中性阶的色温一致

两张中灰的面板一张略蓝、一张偏黄，单独看都中性，并排之后明显不像同一种材质。

## 迁移前先弄清它解决什么

让整组灰阶在冷暖方向上保持一致，并在真实相邻表面验证。对照时保持明暗层级，逐个看灰背景、边框与阴影是否互相打架。

## 适用边界

不得以色温替代文字对比或状态编码。

## 试出两种做法的差别

设置基准灰，沿同一渐变检查相邻中性阶的色温。

- [`principle/book-neutral-temperature/recommended`](examples/recommended/index.html)。设置基准灰，沿同一渐变检查相邻中性阶的色温。
- [`principle/book-neutral-temperature/avoid`](examples/avoid/index.html)。灰阶中混入异温分量。
- [`principle/book-neutral-temperature/comparison`](examples/comparison/index.html)。设置基准灰，沿同一渐变检查相邻中性阶的色温。 对照观察：灰阶中混入异温分量。

## 这次在页面上核对什么

以邻接面板比较暖灰和冷灰温度一致性。


## 相关规则与源码

[Color Scale 色阶系统](#/knowledge/recipe/book-color-scale) · [按中性、主色和语义色组织色板](#/knowledge/principle/book-palette-families) · [用与底色相关的次级文字色](#/knowledge/principle/book-colored-bg) · [选择能解释色相、饱和度和明度的表示](#/knowledge/principle/book-hsl-control) · [用真实角色锚定色阶](#/knowledge/principle/book-predefine-shades) · [调明度时同时观察色彩强度](#/knowledge/principle/book-preserve-chroma) · [保证实际前景背景对比](#/knowledge/principle/book-contrast) · [中性与品牌色阶](#/knowledge/pattern/book-palette)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-neutral-temperature/results.json)

## 来源

- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154

[原始记录与字段证据](references/sources.json)

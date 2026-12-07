# 选择能解释色相、饱和度和明度的表示

设计系统里想给主色加一档较浅状态，只从十六进制里找差值，很难说清究竟变了什么。

## 迁移前先弄清它解决什么

选择能分别描述色相、饱和及明度的表示，让调整有具体目标。它可以帮助维护关系，但视觉亮度仍应通过真实色样和相关对比确认。

## 适用边界

别把历史浏览器描述用作现在的色彩能力清单。

## 打开对应实例

选择 HSL 单一坐标并移动色彩推杆，检查颜色表达式。

- [`principle/book-hsl-control/recommended`](examples/recommended/index.html)。选择 HSL 单一坐标并移动色彩推杆，检查颜色表达式。
- [`principle/book-hsl-control/avoid`](examples/avoid/index.html)。使用对应 RGB 通道时难以解释视觉变化。
- [`principle/book-hsl-control/comparison`](examples/comparison/index.html)。选择 HSL 单一坐标并移动色彩推杆，检查颜色表达式。 对照观察：使用对应 RGB 通道时难以解释视觉变化。

## 把验收条件带回业务

实际界面改变 H/S/L 中某个量，讲清局部可预测范围。

## 相关规则与源码

[按中性、主色和语义色组织色板](#/knowledge/principle/book-palette-families) · [用与底色相关的次级文字色](#/knowledge/principle/book-colored-bg) · [用真实角色锚定色阶](#/knowledge/principle/book-predefine-shades) · [调明度时同时观察色彩强度](#/knowledge/principle/book-preserve-chroma) · [让中性阶的色温一致](#/knowledge/principle/book-neutral-temperature) · [保证实际前景背景对比](#/knowledge/principle/book-contrast) · [中性与品牌色阶](#/knowledge/pattern/book-palette) · [真实界面文字对比](#/knowledge/quality-rule/book-theme-contrast)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Color](../../shared/quality-book/Color.jsx)

## 来源

- Adam Wathan & Steve Schoger · 摒弃十六进制，采用 HSL · 印刷页 119 · local-book:refactoring-ui-book#page=132
- Adam Wathan & Steve Schoger · 摒弃十六进制，采用 HSL · 印刷页 120 · local-book:refactoring-ui-book#page=133

[原始记录与字段证据](references/sources.json)

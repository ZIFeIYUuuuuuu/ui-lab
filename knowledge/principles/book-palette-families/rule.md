# 按中性、主色和语义色组织色板

表单、导航和警示全从一个调色盘找可用颜色，几轮维护之后，主色也开始表示错误。

## 迁移前先弄清它解决什么

先划分中性、品牌与反馈角色，同一角色再定义表面、边界和前景。把用途写进 token 名称和使用说明，在实际组件里检验状态之间的区分。

## 适用边界

小产品无需只为满足数量硬增色阶。

## 试出两种做法的差别

筛选品牌、中性和警示色族，比较同屏样本和角色。

- [`principle/book-palette-families/recommended`](examples/recommended/index.html)。筛选品牌、中性和警示色族，比较同屏样本和角色。
- [`principle/book-palette-families/avoid`](examples/avoid/index.html)。所有角色沿用品牌色。
- [`principle/book-palette-families/comparison`](examples/comparison/index.html)。筛选品牌、中性和警示色族，比较同屏样本和角色。 对照观察：所有角色沿用品牌色。

## 这次在页面上核对什么

用同一组件正对三套角色与状态色，避免无限混用。

## 相关规则与源码

[Color Scale 色阶系统](#/knowledge/recipe/book-color-scale) · [用与底色相关的次级文字色](#/knowledge/principle/book-colored-bg) · [选择能解释色相、饱和度和明度的表示](#/knowledge/principle/book-hsl-control) · [用真实角色锚定色阶](#/knowledge/principle/book-predefine-shades) · [调明度时同时观察色彩强度](#/knowledge/principle/book-preserve-chroma) · [让中性阶的色温一致](#/knowledge/principle/book-neutral-temperature) · [保证实际前景背景对比](#/knowledge/principle/book-contrast) · [中性与品牌色阶](#/knowledge/pattern/book-palette)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Color](../../shared/quality-book/Color.jsx)

## 来源

- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 123 · local-book:refactoring-ui-book#page=136
- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 124 · local-book:refactoring-ui-book#page=137

[原始记录与字段证据](references/sources.json)

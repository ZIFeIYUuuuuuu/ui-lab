# 中性与品牌色阶

菜单背景用冷灰，禁用层却突然偏暖，品牌亮色又找不到能作文字的深档。

## 模式如何工作

分别设置中性表面和品牌角色，然后用真实控件检查两系交汇处。用色温协调背景和边界，同时满足实际文字对比与状态辨认。

## 适用边界

色阶数按需求及主题调节，勿用纯数学替代复核。

## 打开对应实例

编辑品牌或中性色，核对实际校样文字及行动色。

- [`pattern/book-palette/recommended`](examples/recommended/index.html)。编辑品牌或中性色，核对实际校样文字及行动色。
- [`pattern/book-palette/avoid`](examples/avoid/index.html)。文档文字也映射到品牌色。
- [`pattern/book-palette/comparison`](examples/comparison/index.html)。编辑品牌或中性色，核对实际校样文字及行动色。 对照观察：文档文字也映射到品牌色。

## 把验收条件带回业务

中性和品牌色是模式组合，跨两种状态检验。

## 相关规则与源码

[Color Scale 色阶系统](#/knowledge/recipe/book-color-scale) · [按中性、主色和语义色组织色板](#/knowledge/principle/book-palette-families) · [用与底色相关的次级文字色](#/knowledge/principle/book-colored-bg) · [选择能解释色相、饱和度和明度的表示](#/knowledge/principle/book-hsl-control) · [用真实角色锚定色阶](#/knowledge/principle/book-predefine-shades) · [调明度时同时观察色彩强度](#/knowledge/principle/book-preserve-chroma) · [让中性阶的色温一致](#/knowledge/principle/book-neutral-temperature) · [保证实际前景背景对比](#/knowledge/principle/book-contrast)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Color](../../shared/quality-book/Color.jsx)

## 来源

- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 123 · local-book:refactoring-ui-book#page=136
- Adam Wathan & Steve Schoger · 你需要的颜色比你想象的要多 · 印刷页 124 · local-book:refactoring-ui-book#page=137
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154

[原始记录与字段证据](references/sources.json)

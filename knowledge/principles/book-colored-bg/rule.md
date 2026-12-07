# 用与底色相关的次级文字色

状态提示放在有色背景上，整站统一的灰文字一贴上去显得像一块外来的标签，有时还不够清楚。

## 迁移前先弄清它解决什么

让次级文字与所在表面保留可辨的色调关系，再量真实前景与背景的对比。可用同色系更深或更浅的一档，但不要只在色板白底上预览。

## 适用边界

图像和渐变底须核对局部实际对比。

## 试出两种做法的差别

拖动色彩区域，核对浅底与次级文字之间的色彩联系。

- [`principle/book-colored-bg/recommended`](examples/recommended/index.html)。拖动色彩区域，核对浅底与次级文字之间的色彩联系。
- [`principle/book-colored-bg/avoid`](examples/avoid/index.html)。次级文字总用同一份固定灰。
- [`principle/book-colored-bg/comparison`](examples/comparison/index.html)。拖动色彩区域，核对浅底与次级文字之间的色彩联系。 对照观察：次级文字总用同一份固定灰。

## 这次在页面上核对什么

次级文字受底色影响，需要同时读数和体验实际表面。

## 相关规则与源码

[按中性、主色和语义色组织色板](#/knowledge/principle/book-palette-families) · [选择能解释色相、饱和度和明度的表示](#/knowledge/principle/book-hsl-control) · [用真实角色锚定色阶](#/knowledge/principle/book-predefine-shades) · [调明度时同时观察色彩强度](#/knowledge/principle/book-preserve-chroma) · [让中性阶的色温一致](#/knowledge/principle/book-neutral-temperature) · [保证实际前景背景对比](#/knowledge/principle/book-contrast) · [中性与品牌色阶](#/knowledge/pattern/book-palette) · [真实界面文字对比](#/knowledge/quality-rule/book-theme-contrast)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Color](../../shared/quality-book/Color.jsx)

## 来源

- Adam Wathan & Steve Schoger · 不要在彩色背景上使用灰色文字 · 印刷页 36 · local-book:refactoring-ui-book#page=40
- Adam Wathan & Steve Schoger · 不要在彩色背景上使用灰色文字 · 印刷页 38 · local-book:refactoring-ui-book#page=42

[原始记录与字段证据](references/sources.json)

# 用真实角色锚定色阶

调色工具生成了一条漂亮的十阶色带，但实际没有一阶适合作主要正文，边框也要另找一个颜色。

## 迁移前先弄清它解决什么

从业务对象所需的表面、文字、边界与交互状态反推色阶锚点。先调整这些必要角色，再补中间过渡。实测对比与颜色关系后才将色阶作为团队资源。

## 适用边界

不要把均匀数学间隔当作视觉校准。

## 在样例中找这条线索

移动参照角色、选择色相样本，核对正文、表面、边框的映射。

- [`principle/book-predefine-shades/recommended`](examples/recommended/index.html)。移动参照角色、选择色相样本，核对正文、表面、边框的映射。
- [`principle/book-predefine-shades/avoid`](examples/avoid/index.html)。整条色阶固定，不跟产品色相变化。
- [`principle/book-predefine-shades/comparison`](examples/comparison/index.html)。移动参照角色、选择色相样本，核对正文、表面、边框的映射。 对照观察：整条色阶固定，不跟产品色相变化。

## 迁移后的复验

先锚定表面、文字和边界角色，再补中间阶。

## 相关规则与源码

[Color Scale 色阶系统](#/knowledge/recipe/book-color-scale) · [按中性、主色和语义色组织色板](#/knowledge/principle/book-palette-families) · [用与底色相关的次级文字色](#/knowledge/principle/book-colored-bg) · [选择能解释色相、饱和度和明度的表示](#/knowledge/principle/book-hsl-control) · [调明度时同时观察色彩强度](#/knowledge/principle/book-preserve-chroma) · [让中性阶的色温一致](#/knowledge/principle/book-neutral-temperature) · [保证实际前景背景对比](#/knowledge/principle/book-contrast) · [中性与品牌色阶](#/knowledge/pattern/book-palette)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Color](../../shared/quality-book/Color.jsx)

## 来源

- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144

[原始记录与字段证据](references/sources.json)

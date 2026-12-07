# 保证实际前景背景对比

设计稿上的按钮文字明亮可见，放到真实背景渐变之上，最浅的一段却几乎消失。

## 迁移前先弄清它解决什么

先确定真正接触的前景和背景，考虑透明层、渐变或图片，把对比按实际取值计算。再按字号、字重和文字用途判断阈值。易读感和对比读数都要检查。

## 适用边界

执行时按 WCAG 尺寸及字重定义，勿把译文约 18px 当精确分界。

## 在样例中找这条线索

在颜色面板选择一个含透明度的校样色，切换深浅承托底板，核对真实合成对比。

- [`principle/book-contrast/recommended`](examples/recommended/index.html)。在颜色面板选择一个含透明度的校样色，切换深浅承托底板，核对真实合成对比。
- [`principle/book-contrast/avoid`](examples/avoid/index.html)。提示文字使用低对比灰色。
- [`principle/book-contrast/comparison`](examples/comparison/index.html)。在颜色面板选择一个含透明度的校样色，切换深浅承托底板，核对真实合成对比。 对照观察：提示文字使用低对比灰色。

## 迁移后的复验

测真实前景和实际背景，文字面积或字号不能替代对比读数。

## 相关规则与源码

[Color Scale 色阶系统](#/knowledge/recipe/book-color-scale) · [Image Contrast 图像文字](#/knowledge/recipe/book-image-contrast) · [按中性、主色和语义色组织色板](#/knowledge/principle/book-palette-families) · [用与底色相关的次级文字色](#/knowledge/principle/book-colored-bg) · [选择能解释色相、饱和度和明度的表示](#/knowledge/principle/book-hsl-control) · [用真实角色锚定色阶](#/knowledge/principle/book-predefine-shades) · [调明度时同时观察色彩强度](#/knowledge/principle/book-preserve-chroma) · [让中性阶的色温一致](#/knowledge/principle/book-neutral-temperature)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Color](../../shared/quality-book/Color.jsx)

## 来源

- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156

[原始记录与字段证据](references/sources.json)

# 真实界面文字对比

色板上的浅灰文字看得清，进入真实页面后叠在透明表面上却达不到预期。

## 在实际页面上怎么判断

用实际前景和底色计算读数，并根据字号、字重及用途确定阈值。对渐变、图片和交互态查看最不利的区域。记录测量位置便于复跑。

## 适用边界

照片逐处检查文字区域；文本对比测试不能代替完整无障碍验收。

## 打开对应实例

切换实际主题并编辑前景色，检查计算样式的对比读数。

- [`quality-rule/book-theme-contrast/recommended`](examples/recommended/index.html)。切换实际主题并编辑前景色，检查计算样式的对比读数。
- [`quality-rule/book-theme-contrast/avoid`](examples/avoid/index.html)。暗色模式也按白色背景计算。
- [`quality-rule/book-theme-contrast/comparison`](examples/comparison/index.html)。切换实际主题并编辑前景色，检查计算样式的对比读数。 对照观察：暗色模式也按白色背景计算。

## 把验收条件带回业务

使用可追溯对比读数，明确字号、字重和状态要求。

## 相关规则与源码

[Button 视觉主次](#/knowledge/recipe/book-button-hierarchy) · [Input 凹入处理](#/knowledge/recipe/book-input-inset) · [Typography 层级](#/knowledge/recipe/book-type-hierarchy) · [Color Scale 色阶系统](#/knowledge/recipe/book-color-scale) · [Image Contrast 图像文字](#/knowledge/recipe/book-image-contrast) · [Empty State 首次使用](#/knowledge/recipe/book-empty-state) · [按中性、主色和语义色组织色板](#/knowledge/principle/book-palette-families) · [用与底色相关的次级文字色](#/knowledge/principle/book-colored-bg)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Color](../../shared/quality-book/Color.jsx)

## 来源

- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)

适用判据见 [W3C 对 WCAG 2.2 文本对比的说明](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)。本地读数针对示例中实色文字和不透明背景。

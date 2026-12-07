# 调明度时同时观察色彩强度

把同一主题色一路拉亮，浅档仍然过于刺眼。一路拉暗，深档又显得混浊。

## 迁移前先弄清它解决什么

调明度时一起观察视觉饱和。不要只靠公式维持数值相同，在同一品牌表面和文字样本里比较两组。变化可以逐档修正，保留识别所需的共同色相。

## 适用边界

不要让不同语义色因旋转混淆，检查色域与对比。

## 打开对应实例

调整色相和明度，观察亮端和暗端的色彩强度。

- [`principle/book-preserve-chroma/recommended`](examples/recommended/index.html)。调整色相和明度，观察亮端和暗端的色彩强度。
- [`principle/book-preserve-chroma/avoid`](examples/avoid/index.html)。明度变化时维持固定饱和度。
- [`principle/book-preserve-chroma/comparison`](examples/comparison/index.html)。调整色相和明度，观察亮端和暗端的色彩强度。 对照观察：明度变化时维持固定饱和度。

## 把验收条件带回业务

调明度后对比饱和补偿，观察色样同一视觉家族的读感。


## 相关规则与源码

[按中性、主色和语义色组织色板](#/knowledge/principle/book-palette-families) · [用与底色相关的次级文字色](#/knowledge/principle/book-colored-bg) · [选择能解释色相、饱和度和明度的表示](#/knowledge/principle/book-hsl-control) · [用真实角色锚定色阶](#/knowledge/principle/book-predefine-shades) · [让中性阶的色温一致](#/knowledge/principle/book-neutral-temperature) · [保证实际前景背景对比](#/knowledge/principle/book-contrast) · [中性与品牌色阶](#/knowledge/pattern/book-palette) · [真实界面文字对比](#/knowledge/quality-rule/book-theme-contrast)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-preserve-chroma/results.json)

## 来源

- Adam Wathan & Steve Schoger · 不要让亮度扼杀饱和度 · 印刷页 133 · local-book:refactoring-ui-book#page=147
- Adam Wathan & Steve Schoger · 不要让亮度扼杀饱和度 · 印刷页 136 · local-book:refactoring-ui-book#page=150

[原始记录与字段证据](references/sources.json)

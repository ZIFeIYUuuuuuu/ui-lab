# 用面积和对比度平衡视觉重量

一枚很浅、很大的图标仍然压过右边更深的小标签，因为它占了大块面积。

## 迁移前先弄清它解决什么

同时考虑元素占的空间和前景背景差。装饰图标变大时可降对比，重要信息提高重量时也可改变面积。先检验可读性，再比较整组注意力。

## 适用边界

功能性图标或边界仍需可辨识。

## 在样例中找这条线索

在星级组件中选取印件评分，比较星形面积、颜色和正文的视觉重量。

- [`principle/book-weight-contrast/recommended`](examples/recommended/index.html)。在星级组件中选取印件评分，比较星形面积、颜色和正文的视觉重量。
- [`principle/book-weight-contrast/avoid`](examples/avoid/index.html)。相同尺寸的星标与正文使用近黑色，亮度差异消失。
- [`principle/book-weight-contrast/comparison`](examples/comparison/index.html)。在星级组件中选取印件评分，比较星形面积、颜色和正文的视觉重量。 对照观察：相同尺寸的星标与正文使用近黑色，亮度差异消失。

## 迁移后的复验

改变图标块面积验证视觉重量，读数之外需要实际观察。


## 相关规则与源码

[Button 视觉主次](#/knowledge/recipe/book-button-hierarchy)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-weight-contrast/results.json)

## 来源

- Adam Wathan & Steve Schoger · 平衡重量和对比度 · 印刷页 48 · local-book:refactoring-ui-book#page=54
- Adam Wathan & Steve Schoger · 平衡重量和对比度 · 印刷页 51 · local-book:refactoring-ui-book#page=57

[原始记录与字段证据](references/sources.json)

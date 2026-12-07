# 独立选择 HTML 语义与视觉样式

页面里的三级标题想做得和正文一样大，开发时顺手把 h3 改成 p，结果阅读顺序变了。

## 迁移前先弄清它解决什么

先定真实文档关系，再独立加视觉样式。同一个语义可以进入不同的字号与字重，样式更新也不能改变跨区标题结构。用标题导航复查实际层级。

## 适用边界

视觉调整不能改变辅助技术获得的结构。

## 试出两种做法的差别

输入标题后点击 H2，再改视觉字号，检查编辑器实际节点。

- [`principle/book-semantic-structure/recommended`](examples/recommended/index.html)。输入标题后点击 H2，再改视觉字号，检查编辑器实际节点。
- [`principle/book-semantic-structure/avoid`](examples/avoid/index.html)。H2 只放大显示，编辑内容仍是段落。
- [`principle/book-semantic-structure/comparison`](examples/comparison/index.html)。输入标题后点击 H2，再改视觉字号，检查编辑器实际节点。 对照观察：H2 只放大显示，编辑内容仍是段落。

## 这次在页面上核对什么

独立切换语义和形态，验证视觉字号不改变标题层级。


## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-semantic-structure/results.json)

## 来源

- Adam Wathan & Steve Schoger · 将视觉层次结构与文件层次结构分开 · 印刷页 46 · local-book:refactoring-ui-book#page=52
- Adam Wathan & Steve Schoger · 将视觉层次结构与文件层次结构分开 · 印刷页 47 · local-book:refactoring-ui-book#page=53

[原始记录与字段证据](references/sources.json)

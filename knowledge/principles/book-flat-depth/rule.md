# 用相邻色面或硬边表达深度

有些高密度工具面板空间紧，柔光阴影会盖过旁边内容，打印、灰阶和低对比屏幕上也可能几乎看不到。

## 迁移前先弄清它解决什么

使用相邻明暗色面、硬边或小幅高差提示前后层。厚度线索只保留足以判断的部分，抽屉、按钮和标记还须能单独辨认状态。

## 适用边界

深色主题要用真实对比验证，不能简单反转规则。

## 试出两种做法的差别

在底部导航切换内容，看硬边如何区分两层表面。

- [`principle/book-flat-depth/recommended`](examples/recommended/index.html)。在底部导航切换内容，看硬边如何区分两层表面。
- [`principle/book-flat-depth/avoid`](examples/avoid/index.html)。去掉硬边后，层次变得不清楚。
- [`principle/book-flat-depth/comparison`](examples/comparison/index.html)。在底部导航切换内容，看硬边如何区分两层表面。 对照观察：去掉硬边后，层次变得不清楚。

## 这次在页面上核对什么

通过邻接色面或明确硬边表达深度，在弱设备也清楚。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Drawer 视觉层次](#/knowledge/recipe/book-drawer-layering) · [Input 凹入处理](#/knowledge/recipe/book-input-inset) · [以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction) · [阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [分别调节接触阴影和扩散投影](#/knowledge/principle/book-two-shadows) · [让需要连接的视觉层跨过边界](#/knowledge/principle/book-overlap) · [凸起与嵌入剖面](#/knowledge/pattern/book-light-profile)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-flat-depth/results.json)

## 来源

- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183

[原始记录与字段证据](references/sources.json)

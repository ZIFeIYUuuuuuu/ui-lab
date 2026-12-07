# 阴影要与相对高程一致

通知、下拉和对话框全用了同一阴影，用户从阴影读不出哪个浮在最前面。

## 迁移前先弄清它解决什么

先给相邻层定义前后关系，再按距离选择合适的接触影和扩散。检验同屏层级时保留遮挡和参照面，孤立卡片的阴影图不足以说明高程。

## 适用边界

书中五级是示例；视觉高程不自动改变 z-index 和语义。

## 在样例中找这条线索

展开悬浮操作并选择平铺、控件或浮层，检查实际投影。

- [`principle/book-elevation/recommended`](examples/recommended/index.html)。展开悬浮操作并选择平铺、控件或浮层，检查实际投影。
- [`principle/book-elevation/avoid`](examples/avoid/index.html)。不同高程总使用同一阴影。
- [`principle/book-elevation/comparison`](examples/comparison/index.html)。展开悬浮操作并选择平铺、控件或浮层，检查实际投影。 对照观察：不同高程总使用同一阴影。

## 迁移后的复验

同一对象在不同高程需有相应近远程度，按层级验证。

## 相关规则与源码

[Dialog 高程](#/knowledge/recipe/book-dialog-elevation) · [Drawer 视觉层次](#/knowledge/recipe/book-drawer-layering) · [以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction) · [分别调节接触阴影和扩散投影](#/knowledge/principle/book-two-shadows) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [让需要连接的视觉层跨过边界](#/knowledge/principle/book-overlap) · [凸起与嵌入剖面](#/knowledge/pattern/book-light-profile) · [相对高程](#/knowledge/pattern/book-elevation)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Depth](../../shared/quality-book/Depth.jsx)

## 来源

- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175

[原始记录与字段证据](references/sources.json)

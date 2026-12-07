# 相对高程

一个菜单覆盖在卡片上，但菜单只比底层多了一点模糊，视觉上两者像贴在同一面。

## 模式如何工作

给各层定义相对高程并用同屏参照检验。宽扩散用来表达更远的距离，接触影让边界不漂浮。遮罩和前后遮挡也提供空间线索。

## 适用边界

不要把阴影预设直接当 DOM 层叠关系。

## 在样例中找这条线索

打开导出层，再进入格式层，按 Esc 逐层退出。

- [`pattern/book-elevation/recommended`](examples/recommended/index.html)。打开导出层，再进入格式层，按 Esc 逐层退出。
- [`pattern/book-elevation/avoid`](examples/avoid/index.html)。层间缺少独立投影线索。
- [`pattern/book-elevation/comparison`](examples/comparison/index.html)。打开导出层，再进入格式层，按 Esc 逐层退出。 对照观察：层间缺少独立投影线索。

## 迁移后的复验

相对高程以多个同屏对象作为参照。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Dialog 高程](#/knowledge/recipe/book-dialog-elevation) · [Drawer 视觉层次](#/knowledge/recipe/book-drawer-layering) · [以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction) · [阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [分别调节接触阴影和扩散投影](#/knowledge/principle/book-two-shadows) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [让需要连接的视觉层跨过边界](#/knowledge/principle/book-overlap)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Depth](../../shared/quality-book/Depth.jsx)

## 来源

- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183

[原始记录与字段证据](references/sources.json)

# 重叠与前后层

视频卡跨过封面区，本来想连接标题和正文，却盖住下面的链接。

## 模式如何工作

重叠要建立可读前后关系，并给剩余内容留实际空间。复验相邻元素、可见顺序与命中区，保证窄宽下前景不会遮挡仍须操作的部分。

## 适用边界

焦点、点击区和关键内容仍需完整。

## 打开对应实例

横向滑开印刷签条，查看背后操作并签收或退校。

- [`pattern/book-layered/recommended`](examples/recommended/index.html)。横向滑开印刷签条，查看背后操作并签收或退校。
- [`pattern/book-layered/avoid`](examples/avoid/index.html)。前层去掉接触阴影，揭开时层间分离感变弱。
- [`pattern/book-layered/comparison`](examples/comparison/index.html)。横向滑开印刷签条，查看背后操作并签收或退校。 对照观察：前层去掉接触阴影，揭开时层间分离感变弱。

## 把验收条件带回业务

从前后遮挡判断重叠，交互命中边界也要独立验证。

## 相关规则与源码

[Drawer 视觉层次](#/knowledge/recipe/book-drawer-layering) · [以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction) · [阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [分别调节接触阴影和扩散投影](#/knowledge/principle/book-two-shadows) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [让需要连接的视觉层跨过边界](#/knowledge/principle/book-overlap) · [凸起与嵌入剖面](#/knowledge/pattern/book-light-profile) · [相对高程](#/knowledge/pattern/book-elevation)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Depth](../../shared/quality-book/Depth.jsx)

## 来源

- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 170 · local-book:refactoring-ui-book#page=185
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 171 · local-book:refactoring-ui-book#page=186
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175

[原始记录与字段证据](references/sources.json)

# 让需要连接的视觉层跨过边界

详情卡既属于上方封面，又需要同下方信息连在一起，两者被一道水平线完全隔开。

## 迁移前先弄清它解决什么

让卡片有意跨过分界，将前后关系变成一个连续的阅读线索。用遮挡和叠层沟通连接，测试窄条件下是否盖住文字、焦点或操作入口。

## 适用边界

不得遮住文字、点击区或焦点环。

## 在样例中找这条线索

拖入或选择真实封面，在托盘内查看图片预览，再移除封面。

- [`principle/book-overlap/recommended`](examples/recommended/index.html)。拖入或选择真实封面，在托盘内查看图片预览，再移除封面。
- [`principle/book-overlap/avoid`](examples/avoid/index.html)。整张封面沉入正文一侧，两个区域失去联系。
- [`principle/book-overlap/comparison`](examples/comparison/index.html)。拖入或选择真实封面，在托盘内查看图片预览，再移除封面。 对照观察：整张封面沉入正文一侧，两个区域失去联系。

## 迁移后的复验

跨区卡片是前后关系的一部分，使用时检查不会挡住其他内容。

## 相关规则与源码

[Drawer 视觉层次](#/knowledge/recipe/book-drawer-layering) · [以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction) · [阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [分别调节接触阴影和扩散投影](#/knowledge/principle/book-two-shadows) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [凸起与嵌入剖面](#/knowledge/pattern/book-light-profile) · [相对高程](#/knowledge/pattern/book-elevation) · [重叠与前后层](#/knowledge/pattern/book-layered)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Depth](../../shared/quality-book/Depth.jsx)

## 来源

- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 170 · local-book:refactoring-ui-book#page=185
- Adam Wathan & Steve Schoger · 重叠元素创建图层 · 印刷页 171 · local-book:refactoring-ui-book#page=186

[原始记录与字段证据](references/sources.json)

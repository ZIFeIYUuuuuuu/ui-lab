# 以统一光向区分凸起与凹入

卡片上边的高光像从上方照来，输入框的亮面又在另一边，整套界面的凹凸关系显得混乱。

## 迁移前先弄清它解决什么

先定同一虚拟光源。凸出的边与投影方向对应。凹槽的受光边不同。用凸面和凹面并排检查，深色主题也保持同方向。

## 适用边界

细线对比不得成为识别编辑区的唯一线索。

## 试出两种做法的差别

通过可聚焦的光向图卡从左上改为右上，同时比较凸面与凹面的受光。

- [`principle/book-light-direction/recommended`](examples/recommended/index.html)。通过可聚焦的光向图卡从左上改为右上，同时比较凸面与凹面的受光。
- [`principle/book-light-direction/avoid`](examples/avoid/index.html)。凹面沿用凸面的投影方向。
- [`principle/book-light-direction/comparison`](examples/comparison/index.html)。通过可聚焦的光向图卡从左上改为右上，同时比较凸面与凹面的受光。 对照观察：凹面沿用凸面的投影方向。

## 这次在页面上核对什么

同光向同时照到凸面和凹面，检查投影方向一致性。

## 相关规则与源码

[Input 凹入处理](#/knowledge/recipe/book-input-inset) · [阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [分别调节接触阴影和扩散投影](#/knowledge/principle/book-two-shadows) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [让需要连接的视觉层跨过边界](#/knowledge/principle/book-overlap) · [凸起与嵌入剖面](#/knowledge/pattern/book-light-profile) · [相对高程](#/knowledge/pattern/book-elevation) · [重叠与前后层](#/knowledge/pattern/book-layered)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Depth](../../shared/quality-book/Depth.jsx)

## 来源

- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 150 · local-book:refactoring-ui-book#page=164
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 155 · local-book:refactoring-ui-book#page=169
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 157 · local-book:refactoring-ui-book#page=171

[原始记录与字段证据](references/sources.json)

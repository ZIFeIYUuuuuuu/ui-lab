# 凸起与嵌入剖面

同一个选择区里，凸起的按钮和内陷的输入框看成了两张贴平的片，失去可交互边缘。

## 模式如何工作

用一个光向组织上缘高光、底部阴影和凹面亮侧。在两主题中先检查边界和状态，影子可弱化，凸凹关系应继续可读。

## 适用边界

维持输入边界、焦点与失效状态的独立提示。

## 试出两种做法的差别

激活压印模式，再释放它，观察同一印模的凹凸变化。

- [`pattern/book-light-profile/recommended`](examples/recommended/index.html)。激活压印模式，再释放它，观察同一印模的凹凸变化。
- [`pattern/book-light-profile/avoid`](examples/avoid/index.html)。压印状态仍保留外投影。
- [`pattern/book-light-profile/comparison`](examples/comparison/index.html)。激活压印模式，再释放它，观察同一印模的凹凸变化。 对照观察：压印状态仍保留外投影。

## 这次在页面上核对什么

剖面同时呈现凸边与内陷，不能只给抬升样例。

## 相关规则与源码

[Input 凹入处理](#/knowledge/recipe/book-input-inset) · [以统一光向区分凸起与凹入](#/knowledge/principle/book-light-direction) · [阴影要与相对高程一致](#/knowledge/principle/book-elevation) · [分别调节接触阴影和扩散投影](#/knowledge/principle/book-two-shadows) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [让需要连接的视觉层跨过边界](#/knowledge/principle/book-overlap) · [相对高程](#/knowledge/pattern/book-elevation) · [重叠与前后层](#/knowledge/pattern/book-layered)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Depth](../../shared/quality-book/Depth.jsx)

## 来源

- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 150 · local-book:refactoring-ui-book#page=164
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 155 · local-book:refactoring-ui-book#page=169
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 157 · local-book:refactoring-ui-book#page=171
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183

[原始记录与字段证据](references/sources.json)

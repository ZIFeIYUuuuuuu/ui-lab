# Card 间距与深度

卡片在宽布局既有内容呼吸感又有轻微深度，进入密集列表后一整行只剩阴影。

## 把规则落到组件

分开维护卡片宽度、内距及表面高程。随密度减少装饰、保留阅读和命中意义。检查标题两行、主要操作和暗主题，避免层次依赖大量阴影。

## 适用边界

独立尺寸增加响应式状态，浅色深度需要实测。

## 打开对应实例

展开资料卡再折叠，比较边距、接触阴影和承托关系。

- [`recipe/book-card-spacing-depth/recommended`](examples/recommended/index.html)。展开资料卡再折叠，比较边距、接触阴影和承托关系。
- [`recipe/book-card-spacing-depth/avoid`](examples/avoid/index.html)。无论内容状态如何都使用拥挤平面。
- [`recipe/book-card-spacing-depth/comparison`](examples/comparison/index.html)。展开资料卡再折叠，比较边距、接触阴影和承托关系。 对照观察：无论内容状态如何都使用拥挤平面。

## 把验收条件带回业务

给卡片不同密度和暗主题的间距、表面参数。

## 相关规则与源码

[固定、限宽和流体按内容选用](#/knowledge/principle/book-grid-width) · [分别调整组件文字与内距](#/knowledge/principle/book-independent-sizing) · [组间距大于组内距](#/knowledge/principle/book-spacing-group) · [并排混字号优先看文字基线](#/knowledge/principle/book-baseline) · [用相邻色面或硬边表达深度](#/knowledge/principle/book-flat-depth) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders) · [内容限宽与独立比例](#/knowledge/pattern/book-width-fit) · [间距分组](#/knowledge/pattern/book-spacing-groups)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DesignDecisions](../../shared/quality-scenarios/DesignDecisions.jsx)

## 来源

- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 72 · local-book:refactoring-ui-book#page=79
- Adam Wathan & Steve Schoger · 网格被高估了 · 印刷页 78 · local-book:refactoring-ui-book#page=86
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 79 · local-book:refactoring-ui-book#page=87
- Adam Wathan & Steve Schoger · 相对尺寸不能缩放 · 印刷页 82 · local-book:refactoring-ui-book#page=91
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 83 · local-book:refactoring-ui-book#page=92
- Adam Wathan & Steve Schoger · 避免模棱两可的间距 · 印刷页 84 · local-book:refactoring-ui-book#page=93
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 102 · local-book:refactoring-ui-book#page=114
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 103 · local-book:refactoring-ui-book#page=115
- Adam Wathan & Steve Schoger · 基线，非中心 · 印刷页 104 · local-book:refactoring-ui-book#page=116
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183
- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 206 · local-book:refactoring-ui-book#page=222
- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 209 · local-book:refactoring-ui-book#page=225
- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 65 · local-book:refactoring-ui-book#page=72
- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 70 · local-book:refactoring-ui-book#page=77
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 60 · local-book:refactoring-ui-book#page=66
- Adam Wathan & Steve Schoger · 建立间距和尺寸系统 · 印刷页 64 · local-book:refactoring-ui-book#page=70
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 158 · local-book:refactoring-ui-book#page=173
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 159 · local-book:refactoring-ui-book#page=174
- Adam Wathan & Steve Schoger · 利用阴影表达海拔高度 · 印刷页 160 · local-book:refactoring-ui-book#page=175
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 163 · local-book:refactoring-ui-book#page=178
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 164 · local-book:refactoring-ui-book#page=179
- Adam Wathan & Steve Schoger · 阴影有两个部分 · 印刷页 166 · local-book:refactoring-ui-book#page=181
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 99 · local-book:refactoring-ui-book#page=111
- Adam Wathan & Steve Schoger · 控制生产线长度 · 印刷页 101 · local-book:refactoring-ui-book#page=113
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 105 · local-book:refactoring-ui-book#page=117
- Adam Wathan & Steve Schoger · 线高成正比 · 印刷页 106 · local-book:refactoring-ui-book#page=119

[原始记录与字段证据](references/sources.json)

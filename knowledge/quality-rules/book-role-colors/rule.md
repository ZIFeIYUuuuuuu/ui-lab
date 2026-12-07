# 配色色阶与状态提示

颜色系统把错误、已选和成功都分到不同档了，一关掉颜色仍难辨当前项。

## 在实际页面上怎么判断

分别核对色阶分配和冗余状态线索。先看语义颜色是否符合角色，再去掉色彩验证文字、形状和焦点仍能传达含义。

## 适用边界

所需灰阶数随主题和角色变化。

## 试出两种做法的差别

选中语义角色，再转为灰度观察文字与图形线索。

- [`quality-rule/book-role-colors/recommended`](examples/recommended/index.html)。选中语义角色，再转为灰度观察文字与图形线索。
- [`quality-rule/book-role-colors/avoid`](examples/avoid/index.html)。不同角色都显示相同字样和形状。
- [`quality-rule/book-role-colors/comparison`](examples/comparison/index.html)。选中语义角色，再转为灰度观察文字与图形线索。 对照观察：不同角色都显示相同字样和形状。

## 这次在页面上核对什么

分别核对色阶角色及去除颜色后的状态指示。

## 相关规则与源码

[Color Scale 色阶系统](#/knowledge/recipe/book-color-scale) · [Navigation 当前项](#/knowledge/recipe/book-navigation-emphasis) · [Table 信息层级](#/knowledge/recipe/book-table-hierarchy) · [用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [优先强化已有控件与标记](#/knowledge/principle/book-enrich-defaults) · [用少量强调边表达重点](#/knowledge/principle/book-accent-border) · [以低干扰背景塑造区块](#/knowledge/principle/book-background-treatment) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [ColorState](../../shared/quality-book/ColorState.jsx)

## 来源

- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161

[原始记录与字段证据](references/sources.json)

# Navigation 当前项

Navigation 只有一组通用 hover，在页面切换后，当前项、键盘位置和暂时悬停都用同一种背景。

## 把规则落到组件

用独立线索和语义标记分别表达三个状态。比较灰阶、紧凑导航和键盘移动，只有实际导航行为能更新当前项。

## 适用边界

过度弱化会使其他链接难发现。

## 打开对应实例

用菜单跨栏目导航，再从浏览器后退，核对地址和当前项。

- [`recipe/book-navigation-emphasis/recommended`](examples/recommended/index.html)。用菜单跨栏目导航，再从浏览器后退，核对地址和当前项。
- [`recipe/book-navigation-emphasis/avoid`](examples/avoid/index.html)。只有内容改变，导航缺乏当前项标识。
- [`recipe/book-navigation-emphasis/comparison`](examples/comparison/index.html)。用菜单跨栏目导航，再从浏览器后退，核对地址和当前项。 对照观察：只有内容改变，导航缺乏当前项标识。

## 把验收条件带回业务

当前项、焦点和 hover 相互独立，图形和语义同步。

## 相关规则与源码

[从弱化竞争元素入手](#/knowledge/principle/book-deemphasis) · [按语境决定链接强调程度](#/knowledge/principle/book-link-emphasis) · [用少量强调边表达重点](#/knowledge/principle/book-accent-border) · [用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [主次视觉层级](#/knowledge/pattern/book-hierarchy) · [强调边与弱装饰](#/knowledge/pattern/book-accent) · [导航当前态](#/knowledge/quality-rule/book-active-nav) · [配色色阶与状态提示](#/knowledge/quality-rule/book-role-colors)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [ColorState](../../shared/quality-book/ColorState.jsx)

## 来源

- Adam Wathan & Steve Schoger · 通过取消强调来强调 · 印刷页 39 · local-book:refactoring-ui-book#page=43
- Adam Wathan & Steve Schoger · 并非每个链接都需要颜色 · 印刷页 109 · local-book:refactoring-ui-book#page=122
- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 195 · local-book:refactoring-ui-book#page=211
- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 196 · local-book:refactoring-ui-book#page=212
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 198 · local-book:refactoring-ui-book#page=214
- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 199 · local-book:refactoring-ui-book#page=215
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 139 · local-book:refactoring-ui-book#page=153
- Adam Wathan & Steve Schoger · 灰色不一定是灰色 · 印刷页 140 · local-book:refactoring-ui-book#page=154
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 129 · local-book:refactoring-ui-book#page=142
- Adam Wathan & Steve Schoger · 预先确定您的色调 · 印刷页 131 · local-book:refactoring-ui-book#page=144

[原始记录与字段证据](references/sources.json)

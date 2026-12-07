# 导航当前态

导航的当前项和鼠标悬停用了同样一条蓝底，Tab 移入后页面归属不再明确。

## 在实际页面上怎么判断

检查当前项、焦点、hover 三种状态能单独存在。去掉颜色后仍应辨认当前位置。导航链接同步使用适当的语义标记。

## 适用边界

导航链接和 Tabs 按各自语义实现。

## 打开对应实例

沿面包屑返回上级，再进入下一级，核对当前路径。

- [`quality-rule/book-active-nav/recommended`](examples/recommended/index.html)。沿面包屑返回上级，再进入下一级，核对当前路径。
- [`quality-rule/book-active-nav/avoid`](examples/avoid/index.html)。当前层缺少独立的语义提示。
- [`quality-rule/book-active-nav/comparison`](examples/comparison/index.html)。沿面包屑返回上级，再进入下一级，核对当前路径。 对照观察：当前层缺少独立的语义提示。

## 把验收条件带回业务

核对键盘浏览导航及灰阶时当前项可辨。

## 相关规则与源码

[Navigation 当前项](#/knowledge/recipe/book-navigation-emphasis) · [用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [优先强化已有控件与标记](#/knowledge/principle/book-enrich-defaults) · [用少量强调边表达重点](#/knowledge/principle/book-accent-border) · [以低干扰背景塑造区块](#/knowledge/principle/book-background-treatment) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders) · [强调边与弱装饰](#/knowledge/pattern/book-accent) · [减少边框与信息分层](#/knowledge/pattern/book-quiet-separation)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [ColorState](../../shared/quality-book/ColorState.jsx)

## 来源

- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 195 · local-book:refactoring-ui-book#page=211
- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 196 · local-book:refactoring-ui-book#page=212
- Adam Wathan & Steve Schoger · 并非每个链接都需要颜色 · 印刷页 109 · local-book:refactoring-ui-book#page=122
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161

[原始记录与字段证据](references/sources.json)

# 优先强化已有控件与标记

默认控件本来能表达选中和可操作，叠加三个自定义标记后，选中态更难读了。

## 迁移前先弄清它解决什么

先从已有焦点、图标、强调线和原生状态入手，只加强真正不清楚的线索。对照应保留正常按钮行为，并检查取消额外标记后是否仍能辨认状态。

## 适用边界

定制后应保留原语可访问性。

## 试出两种做法的差别

用空格或鼠标确认纸张方向，检查真实复选状态。

- [`principle/book-enrich-defaults/recommended`](examples/recommended/index.html)。用空格或鼠标确认纸张方向，检查真实复选状态。
- [`principle/book-enrich-defaults/avoid`](examples/avoid/index.html)。复选标记的点击范围过小。
- [`principle/book-enrich-defaults/comparison`](examples/comparison/index.html)。用空格或鼠标确认纸张方向，检查真实复选状态。 对照观察：复选标记的点击范围过小。

## 这次在页面上核对什么

提升现有校对控件边界或可读标记，别引入额外装饰。

## 相关规则与源码

[Empty State 首次使用](#/knowledge/recipe/book-empty-state) · [用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [用少量强调边表达重点](#/knowledge/principle/book-accent-border) · [以低干扰背景塑造区块](#/knowledge/principle/book-background-treatment) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders) · [强调边与弱装饰](#/knowledge/pattern/book-accent) · [减少边框与信息分层](#/knowledge/pattern/book-quiet-separation) · [配色色阶与状态提示](#/knowledge/quality-rule/book-role-colors)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

- Adam Wathan & Steve Schoger · 为默认设置充电 · 印刷页 192 · local-book:refactoring-ui-book#page=208

[原始记录与字段证据](references/sources.json)

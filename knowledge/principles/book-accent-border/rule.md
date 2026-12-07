# 用少量强调边表达重点

列表中一张条目正在校对，所有卡片却都有同样的强色左边线，重点反而消失。

## 迁移前先弄清它解决什么

把少量边色留给需要突出的位置，其他卡片靠常规间距和文字分组。确保强调边与状态文字或其他可辨提示一起出现。

## 适用边界

不能把细色边作为选中或错误的唯一提示。

## 在样例中找这条线索

提交空编号，再在分格输入中填入六位真实编号并提交，观察告警强调边及恢复状态。

- [`principle/book-accent-border/recommended`](examples/recommended/index.html)。提交空编号，再在分格输入中填入六位真实编号并提交，观察告警强调边及恢复状态。
- [`principle/book-accent-border/avoid`](examples/avoid/index.html)。成功或普通状态仍持续显示粗强调边。
- [`principle/book-accent-border/comparison`](examples/comparison/index.html)。提交空编号，再在分格输入中填入六位真实编号并提交，观察告警强调边及恢复状态。 对照观察：成功或普通状态仍持续显示粗强调边。

## 迁移后的复验

测一条强调边能否使重点可辨，避免所有区块都加同样标记。

## 相关规则与源码

[Navigation 当前项](#/knowledge/recipe/book-navigation-emphasis) · [用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [优先强化已有控件与标记](#/knowledge/principle/book-enrich-defaults) · [以低干扰背景塑造区块](#/knowledge/principle/book-background-treatment) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders) · [强调边与弱装饰](#/knowledge/pattern/book-accent) · [减少边框与信息分层](#/knowledge/pattern/book-quiet-separation) · [配色色阶与状态提示](#/knowledge/quality-rule/book-role-colors)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 195 · local-book:refactoring-ui-book#page=211
- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 196 · local-book:refactoring-ui-book#page=212

[原始记录与字段证据](references/sources.json)

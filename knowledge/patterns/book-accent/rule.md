# 强调边与弱装饰

主页的消息区、导航和表单都用了很重的装饰边线，方向感反而减弱。

## 模式如何工作

用少量边作为明确标记，用低干扰底色围出区域。按信息角色独立调整其中一项，观察最重要的动作和状态是否仍然清晰。

## 适用边界

同步提供文字、形状或状态语义。

## 在样例中找这条线索

进入不同章节，观察强调边的范围。

- [`pattern/book-accent/recommended`](examples/recommended/index.html)。进入不同章节，观察强调边的范围。
- [`pattern/book-accent/avoid`](examples/avoid/index.html)。每个分支都保留同样的强调边。
- [`pattern/book-accent/comparison`](examples/comparison/index.html)。进入不同章节，观察强调边的范围。 对照观察：每个分支都保留同样的强调边。

## 迁移后的复验

强调边、色面和暗饰按信息角色分配，不能一次同时全换。

## 相关规则与源码

[Navigation 当前项](#/knowledge/recipe/book-navigation-emphasis) · [用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [优先强化已有控件与标记](#/knowledge/principle/book-enrich-defaults) · [用少量强调边表达重点](#/knowledge/principle/book-accent-border) · [以低干扰背景塑造区块](#/knowledge/principle/book-background-treatment) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders) · [减少边框与信息分层](#/knowledge/pattern/book-quiet-separation) · [配色色阶与状态提示](#/knowledge/quality-rule/book-role-colors)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 195 · local-book:refactoring-ui-book#page=211
- Adam Wathan & Steve Schoger · 用重点边框增添色彩 · 印刷页 196 · local-book:refactoring-ui-book#page=212
- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 198 · local-book:refactoring-ui-book#page=214
- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 199 · local-book:refactoring-ui-book#page=215
- Adam Wathan & Steve Schoger · 通过取消强调来强调 · 印刷页 39 · local-book:refactoring-ui-book#page=43

[原始记录与字段证据](references/sources.json)

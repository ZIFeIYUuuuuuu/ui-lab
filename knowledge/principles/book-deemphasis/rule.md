# 从弱化竞争元素入手

关键状态和四段辅助信息挤在卡片里。放大目标会推高整个卡片，而弱化旁边的信息有时已经足够。

## 迁移前先弄清它解决什么

找到最抢注意力的竞争元素，降低它的对比或字重，保留必要可读性。保持主任务的内容和位置相同，比较视线是否更容易落在它上面。

## 适用边界

禁用态与可操作的非活跃项需要区分。

## 在样例中找这条线索

展开工单背景，比较背景信息与待审批动作的显著性。

- [`principle/book-deemphasis/recommended`](examples/recommended/index.html)。展开工单背景，比较背景信息与待审批动作的显著性。
- [`principle/book-deemphasis/avoid`](examples/avoid/index.html)。背景说明获得过强视觉重量。
- [`principle/book-deemphasis/comparison`](examples/comparison/index.html)。展开工单背景，比较背景信息与待审批动作的显著性。 对照观察：背景说明获得过强视觉重量。

## 迁移后的复验

先降低竞争元素的重量，再观察主内容是否被突出。

## 相关规则与源码

[Navigation 当前项](#/knowledge/recipe/book-navigation-emphasis) · [操作的视觉层级](#/knowledge/principle/action-hierarchy) · [按任务重要性安排显著性](#/knowledge/principle/book-importance) · [同时调节字号、字重与对比度](#/knowledge/principle/book-size-weight) · [按当前任务安排操作样式](#/knowledge/principle/book-action-semantics) · [主次视觉层级](#/knowledge/pattern/book-hierarchy) · [主要操作辨识](#/knowledge/quality-rule/book-action-weight) · [Button 视觉主次](#/knowledge/recipe/book-button-hierarchy)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Hierarchy](../../shared/quality-book/Hierarchy.jsx)

## 来源

- Adam Wathan & Steve Schoger · 通过取消强调来强调 · 印刷页 39 · local-book:refactoring-ui-book#page=43

[原始记录与字段证据](references/sources.json)

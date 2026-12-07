# 按当前任务安排操作样式

编辑时删除只是次要危险动作，一进入删除确认，界面的主要任务却变成明确完成或取消。

## 迁移前先弄清它解决什么

从当前任务判断动作主次，再让危险色承担风险提醒。不同阶段可重排主次。记录取消、确认和不可用状态，避免只验初版正常截图。

## 适用边界

独立风险提示仍须醒目且有文字意义。

## 打开对应实例

推进校对阶段，通过附属菜单存草稿或退回校对。

- [`principle/book-action-semantics/recommended`](examples/recommended/index.html)。推进校对阶段，通过附属菜单存草稿或退回校对。
- [`principle/book-action-semantics/avoid`](examples/avoid/index.html)。附属入口与当前主任务争夺强调。
- [`principle/book-action-semantics/comparison`](examples/comparison/index.html)。推进校对阶段，通过附属菜单存草稿或退回校对。 对照观察：附属入口与当前主任务争夺强调。

## 把验收条件带回业务

风险、频率和阶段共同决定按钮外观，更换任务时重算主动作。

## 相关规则与源码

[Button 视觉主次](#/knowledge/recipe/book-button-hierarchy) · [Dialog 高程](#/knowledge/recipe/book-dialog-elevation) · [操作的视觉层级](#/knowledge/principle/action-hierarchy) · [按任务重要性安排显著性](#/knowledge/principle/book-importance) · [同时调节字号、字重与对比度](#/knowledge/principle/book-size-weight) · [从弱化竞争元素入手](#/knowledge/principle/book-deemphasis) · [主次视觉层级](#/knowledge/pattern/book-hierarchy) · [主要操作辨识](#/knowledge/quality-rule/book-action-weight)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Hierarchy](../../shared/quality-book/Hierarchy.jsx)

## 来源

- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60

[原始记录与字段证据](references/sources.json)

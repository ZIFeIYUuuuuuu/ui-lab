# 主要操作辨识

评审问谁是当前的主操作，团队各指一个。这比按钮颜色是否符合品牌更急。

## 在实际页面上怎么判断

每个任务阶段都快速看一次，记录最先辨认的动作，并实际操作确认焦点顺序。禁用的主动作仍需给出原因，引导用户继续处理阻塞项。

## 适用边界

同阶段的等价选项可以同等强调。

## 在样例中找这条线索

按给定任务实际选择交付操作，记录首次选择和经过时间。

- [`quality-rule/book-action-weight/recommended`](examples/recommended/index.html)。按给定任务实际选择交付操作，记录首次选择和经过时间。
- [`quality-rule/book-action-weight/avoid`](examples/avoid/index.html)。所有入口看起来都是主操作。
- [`quality-rule/book-action-weight/comparison`](examples/comparison/index.html)。按给定任务实际选择交付操作，记录首次选择和经过时间。 对照观察：所有入口看起来都是主操作。

## 迁移后的复验

检查每个编辑阶段第一眼主操作及聚焦顺序。

## 相关规则与源码

[Button 视觉主次](#/knowledge/recipe/book-button-hierarchy) · [Dialog 高程](#/knowledge/recipe/book-dialog-elevation) · [操作的视觉层级](#/knowledge/principle/action-hierarchy) · [按任务重要性安排显著性](#/knowledge/principle/book-importance) · [同时调节字号、字重与对比度](#/knowledge/principle/book-size-weight) · [从弱化竞争元素入手](#/knowledge/principle/book-deemphasis) · [按当前任务安排操作样式](#/knowledge/principle/book-action-semantics) · [主次视觉层级](#/knowledge/pattern/book-hierarchy)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Hierarchy](../../shared/quality-book/Hierarchy.jsx)

## 来源

- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35

[原始记录与字段证据](references/sources.json)

# Empty State 首次使用

新工作台没有一份文件，界面已露出一堆过滤和批量控制。用户找不到第一件可做的事。

## 把规则落到组件

从实际创建或导入任务起步，空态提示必须能执行。随后分别检查取消、导入错误、筛选归零与恢复。进入有数据状态后再显示有用的管理控件。

## 适用边界

图示和 CTA 增加布局，需要尊重本页任务和权限。

## 在样例中找这条线索

从空工作区进入新建向导，取消或创建真实本地项目后刷新。

- [`recipe/book-empty-state/recommended`](examples/recommended/index.html)。从空工作区进入新建向导，取消或创建真实本地项目后刷新。
- [`recipe/book-empty-state/avoid`](examples/avoid/index.html)。空态只给泛化的管理入口。
- [`recipe/book-empty-state/comparison`](examples/comparison/index.html)。从空工作区进入新建向导，取消或创建真实本地项目后刷新。 对照观察：空态只给泛化的管理入口。

## 迁移后的复验

新用户可立刻开始实际任务，补导入失败与筛选恢复。

## 相关规则与源码

[为首次无数据建立独立路径](#/knowledge/principle/book-empty-state) · [优先强化已有控件与标记](#/knowledge/principle/book-enrich-defaults) · [按任务重要性安排显著性](#/knowledge/principle/book-importance) · [任务导向的空状态](#/knowledge/pattern/book-empty) · [主次视觉层级](#/knowledge/pattern/book-hierarchy) · [空状态下一步](#/knowledge/quality-rule/book-empty-path) · [真实界面文字对比](#/knowledge/quality-rule/book-theme-contrast) · [从真实任务起步](#/knowledge/principle/book-feature-first)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Empty](../../shared/quality-book/Empty.jsx)

## 来源

- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 203 · local-book:refactoring-ui-book#page=219
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 204 · local-book:refactoring-ui-book#page=220
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 205 · local-book:refactoring-ui-book#page=221
- Adam Wathan & Steve Schoger · 为默认设置充电 · 印刷页 192 · local-book:refactoring-ui-book#page=208
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)

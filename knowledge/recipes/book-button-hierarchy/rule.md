# Button 视觉主次

工具栏里的所有 Button 都从同一个基本样式拷来，提交、取消和危险动作没有明确层级。

## 把规则落到组件

让按钮变体区分当前主次与风险。其业务语义、焦点和 pending 行为独立受控。覆盖确认、禁用、等待和不同主题，再把令牌应用到同组操作。

## 适用边界

减弱次操作会降低可见性，需要保留名称和对比。

## 在样例中找这条线索

修改稿名，打开悬浮命令组并分别执行保存和预检，核对当前稿件与保存次数。

- [`recipe/book-button-hierarchy/recommended`](examples/recommended/index.html)。修改稿名，打开悬浮命令组并分别执行保存和预检，核对当前稿件与保存次数。
- [`recipe/book-button-hierarchy/avoid`](examples/avoid/index.html)。主次悬浮命令都使用高强调色。
- [`recipe/book-button-hierarchy/comparison`](examples/comparison/index.html)。修改稿名，打开悬浮命令组并分别执行保存和预检，核对当前稿件与保存次数。 对照观察：主次悬浮命令都使用高强调色。

## 迁移后的复验

落地按钮视觉令牌与业务含义，覆盖禁用、等待和替代操作。

## 相关规则与源码

[按当前任务安排操作样式](#/knowledge/principle/book-action-semantics) · [按任务重要性安排显著性](#/knowledge/principle/book-importance) · [用面积和对比度平衡视觉重量](#/knowledge/principle/book-weight-contrast) · [主次视觉层级](#/knowledge/pattern/book-hierarchy) · [主要操作辨识](#/knowledge/quality-rule/book-action-weight) · [真实界面文字对比](#/knowledge/quality-rule/book-theme-contrast) · [操作的视觉层级](#/knowledge/principle/action-hierarchy) · [同时调节字号、字重与对比度](#/knowledge/principle/book-size-weight)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Hierarchy](../../shared/quality-book/Hierarchy.jsx)

## 来源

- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 52 · local-book:refactoring-ui-book#page=58
- Adam Wathan & Steve Schoger · 语义是次要的 · 印刷页 54 · local-book:refactoring-ui-book#page=60
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 平衡重量和对比度 · 印刷页 48 · local-book:refactoring-ui-book#page=54
- Adam Wathan & Steve Schoger · 平衡重量和对比度 · 印刷页 51 · local-book:refactoring-ui-book#page=57
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 32 · local-book:refactoring-ui-book#page=36
- Adam Wathan & Steve Schoger · 尺寸并不代表一切 · 印刷页 33 · local-book:refactoring-ui-book#page=37
- Adam Wathan & Steve Schoger · 无障碍并不一定意味着丑陋 · 印刷页 142 · local-book:refactoring-ui-book#page=156
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 176 · local-book:refactoring-ui-book#page=191
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 177 · local-book:refactoring-ui-book#page=193
- Adam Wathan & Steve Schoger · 文字需要一致的对比度 · 印刷页 179 · local-book:refactoring-ui-book#page=195

[原始记录与字段证据](references/sources.json)

# 空状态下一步

发现空状态时，页面只显示同一行提示。导入错误、筛选无结果和真正没创建过留下的人都无法继续。

## 在实际页面上怎么判断

分别检查首次、筛选、失败、无权限和恢复。每种给清楚原因及可执行操作。需要恢复时把现有数据或筛选留住。

## 适用边界

无权限时不能承诺一键创建。

## 在样例中找这条线索

切换查看权限，编辑时将知识目录 JSON 导入收件台，再筛选校样。

- [`quality-rule/book-empty-path/recommended`](examples/recommended/index.html)。切换查看权限，编辑时将知识目录 JSON 导入收件台，再筛选校样。
- [`quality-rule/book-empty-path/avoid`](examples/avoid/index.html)。只读、首次使用与无结果采用泛化提示。
- [`quality-rule/book-empty-path/comparison`](examples/comparison/index.html)。切换查看权限，编辑时将知识目录 JSON 导入收件台，再筛选校样。 对照观察：只读、首次使用与无结果采用泛化提示。

## 迁移后的复验

区分首次、筛选、错误和恢复，不用一个通用零状态。

## 相关规则与源码

[Empty State 首次使用](#/knowledge/recipe/book-empty-state) · [为首次无数据建立独立路径](#/knowledge/principle/book-empty-state) · [从真实任务起步](#/knowledge/principle/book-feature-first) · [任务导向的空状态](#/knowledge/pattern/book-empty)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Empty](../../shared/quality-book/Empty.jsx)

## 来源

- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 203 · local-book:refactoring-ui-book#page=219
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 204 · local-book:refactoring-ui-book#page=220
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 205 · local-book:refactoring-ui-book#page=221
- Adam Wathan & Steve Schoger · 为默认设置充电 · 印刷页 192 · local-book:refactoring-ui-book#page=208

[原始记录与字段证据](references/sources.json)

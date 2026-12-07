# 为首次无数据建立独立路径

新同事第一次打开校样列表，只有“暂无记录”和一排不可用筛选项，不知道从哪里开始。

## 迁移前先弄清它解决什么

首次空状态解释这里会出现什么，并提供可执行的第一步。已有记录但筛选无结果时交代条件，给清除筛选入口。两种情况分别验收。

## 适用边界

加载、错误、权限和无结果要用不同状态。

## 试出两种做法的差别

从空架导入真实文件，检查资料名称是否进入清单。

- [`principle/book-empty-state/recommended`](examples/recommended/index.html)。从空架导入真实文件，检查资料名称是否进入清单。
- [`principle/book-empty-state/avoid`](examples/avoid/index.html)。空状态只显示泛化操作。
- [`principle/book-empty-state/comparison`](examples/comparison/index.html)。从空架导入真实文件，检查资料名称是否进入清单。 对照观察：空状态只显示泛化操作。

## 这次在页面上核对什么

首次进入就提供下一步，区别已有任务被筛零与首次未创建。

## 相关规则与源码

[Empty State 首次使用](#/knowledge/recipe/book-empty-state) · [从真实任务起步](#/knowledge/principle/book-feature-first) · [任务导向的空状态](#/knowledge/pattern/book-empty) · [空状态下一步](#/knowledge/quality-rule/book-empty-path)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Empty](../../shared/quality-book/Empty.jsx)

## 来源

- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 203 · local-book:refactoring-ui-book#page=219
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 204 · local-book:refactoring-ui-book#page=220
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 205 · local-book:refactoring-ui-book#page=221

[原始记录与字段证据](references/sources.json)

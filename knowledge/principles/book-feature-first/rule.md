# 从真实任务起步

新工作台先画完整仪表盘，很容易把注意力用在侧栏和数字上，真正第一份校样却还无法创建。

## 迁移前先弄清它解决什么

先让用户从头到尾完成一个真实任务，例如输入名称、创建并再找回它。由完成过程中的阻碍决定哪里需要搜索或视图，而不是先为未知需求堆控制项。

## 适用边界

已明确要求对接的全局导航与合规框架仍需保留。

## 打开对应实例

用自己的需求搜索真实规则并打开结果；检查无匹配时的提示。

- [`principle/book-feature-first/recommended`](examples/recommended/index.html)。用自己的需求搜索真实规则并打开结果；检查无匹配时的提示。
- [`principle/book-feature-first/avoid`](examples/avoid/index.html)。任务入口旁出现抢占注意力的概览。
- [`principle/book-feature-first/comparison`](examples/comparison/index.html)。用自己的需求搜索真实规则并打开结果；检查无匹配时的提示。 对照观察：任务入口旁出现抢占注意力的概览。

## 把验收条件带回业务

先完整走通提交的真实任务，再补外围控制；不要把首页空态等同项目切入。

## 相关规则与源码

[为首次无数据建立独立路径](#/knowledge/principle/book-empty-state) · [任务导向的空状态](#/knowledge/pattern/book-empty) · [空状态下一步](#/knowledge/quality-rule/book-empty-path) · [Empty State 首次使用](#/knowledge/recipe/book-empty-state)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Empty](../../shared/quality-book/Empty.jsx)

## 来源

- Adam Wathan & Steve Schoger · 从功能开始，而不是从布局开始 · 印刷页 7 · local-book:refactoring-ui-book#page=7
- Adam Wathan & Steve Schoger · 从功能开始，而不是从布局开始 · 印刷页 9 · local-book:refactoring-ui-book#page=9

[原始记录与字段证据](references/sources.json)

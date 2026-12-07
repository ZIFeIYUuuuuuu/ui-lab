# 按任务重新组织已有组件的外观

装订工艺的单选按钮照搬通用控件，只能看到选项名，点了之后才知道这个选项不支持当前材料。

## 迁移前先弄清它解决什么

按任务重组已有控件的外观与内容，例如把必要的限制直接放进选择项。保留熟悉的选择语义，增加有用的信息而不过度改变操作模式。

## 适用边界

独立排序、扫描和键盘操作仍要保留。

## 打开对应实例

用键盘或移除键修改筛选句，核对工艺结果与恢复动作。

- [`principle/book-rethink-components/recommended`](examples/recommended/index.html)。用键盘或移除键修改筛选句，核对工艺结果与恢复动作。
- [`principle/book-rethink-components/avoid`](examples/avoid/index.html)。条件列表缺少解释任务的上下文。
- [`principle/book-rethink-components/comparison`](examples/comparison/index.html)。用键盘或移除键修改筛选句，核对工艺结果与恢复动作。 对照观察：条件列表缺少解释任务的上下文。

## 把验收条件带回业务

直接在任务中切换装订选择的表达，包含缺省与高度受限条件。


## 相关规则与源码

[Table 信息层级](#/knowledge/recipe/book-table-hierarchy)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-rethink-components/results.json)

## 来源

- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 210 · local-book:refactoring-ui-book#page=226
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 212 · local-book:refactoring-ui-book#page=228

[原始记录与字段证据](references/sources.json)

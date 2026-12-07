# 减少边框与信息分层

报告去掉全部边框后变清爽了，三组数据却连成一片，反而要读完标题才知道分组。

## 模式如何工作

用留白、色面或标题界定区块，边框只保留在有区分价值的地方。窄宽、长文字和错误状态仍须能扫描出各组。

## 适用边界

可比较、可排序的字段与功能边界仍需显式。

## 试出两种做法的差别

展开指定账单，核对总额、材料和加工明细的层次。

- [`pattern/book-quiet-separation/recommended`](examples/recommended/index.html)。展开指定账单，核对总额、材料和加工明细的层次。
- [`pattern/book-quiet-separation/avoid`](examples/avoid/index.html)。每账单都套上明显边框。
- [`pattern/book-quiet-separation/comparison`](examples/comparison/index.html)。展开指定账单，核对总额、材料和加工明细的层次。 对照观察：每账单都套上明显边框。

## 这次在页面上核对什么

减少边框后依然能区分信息层级，补长字段和窄窗口核对。

## 相关规则与源码

[Table 信息层级](#/knowledge/recipe/book-table-hierarchy) · [用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [优先强化已有控件与标记](#/knowledge/principle/book-enrich-defaults) · [用少量强调边表达重点](#/knowledge/principle/book-accent-border) · [以低干扰背景塑造区块](#/knowledge/principle/book-background-treatment) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders) · [强调边与弱装饰](#/knowledge/pattern/book-accent) · [配色色阶与状态提示](#/knowledge/quality-rule/book-role-colors)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 206 · local-book:refactoring-ui-book#page=222
- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 209 · local-book:refactoring-ui-book#page=225
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 210 · local-book:refactoring-ui-book#page=226
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 212 · local-book:refactoring-ui-book#page=228
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 111 · local-book:refactoring-ui-book#page=124
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 113 · local-book:refactoring-ui-book#page=126

[原始记录与字段证据](references/sources.json)

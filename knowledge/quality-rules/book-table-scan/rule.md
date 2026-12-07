# 表格扫描与比较

跨行比较报表的数值时，数字格式不一致，表头在滚动后消失，找到一行又忘了这一列是什么。

## 在实际页面上怎么判断

先按目标列完成一次真实比较，检查统一精度、对齐以及相关表头。再试窄屏、排序与空值，不能只在首屏截图确认。

## 适用边界

不同单位、精度和权限应另行处理。

## 试出两种做法的差别

点击金额列表头，检查正负数排序、精度与对齐。

- [`quality-rule/book-table-scan/recommended`](examples/recommended/index.html)。点击金额列表头，检查正负数排序、精度与对齐。
- [`quality-rule/book-table-scan/avoid`](examples/avoid/index.html)。金额不补足精度且改为左对齐。
- [`quality-rule/book-table-scan/comparison`](examples/comparison/index.html)。点击金额列表头，检查正负数排序、精度与对齐。 对照观察：金额不补足精度且改为左对齐。

## 这次在页面上核对什么

按数字列完成真实比较，补表头关联和窄屏。

## 相关规则与源码

[Table 信息层级](#/knowledge/recipe/book-table-hierarchy) · [按内容类型对齐](#/knowledge/principle/book-readable-alignment) · [按上下文决定标签密度](#/knowledge/principle/book-labels)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 30 · local-book:refactoring-ui-book#page=34
- Adam Wathan & Steve Schoger · 并非所有元素都一样 · 印刷页 31 · local-book:refactoring-ui-book#page=35
- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 41 · local-book:refactoring-ui-book#page=46
- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 43 · local-book:refactoring-ui-book#page=49
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 111 · local-book:refactoring-ui-book#page=124
- Adam Wathan & Steve Schoger · 考虑可读性 · 印刷页 113 · local-book:refactoring-ui-book#page=126
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 210 · local-book:refactoring-ui-book#page=226
- Adam Wathan & Steve Schoger · 换位思考 · 印刷页 212 · local-book:refactoring-ui-book#page=228

[原始记录与字段证据](references/sources.json)

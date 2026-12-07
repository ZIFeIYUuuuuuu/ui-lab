# 按内容限制有效宽度

信息卡横跨了整个大屏，正文一行长到读完找不到下一行，短标签也被拉到两边。

## 迁移前先弄清它解决什么

用内容判断有效宽度，而非将容器空间全部占满。正文可限行长，短控件可贴内容，关键表格保留足够列宽。检查从窄容器到宽视口的过渡。

## 适用边界

时间轴和横向对照需要更多宽度。

## 打开对应实例

拖宽阅读舱，核对实际正文宽度何时停止增长，再按编号查询。

- [`principle/book-fit-content/recommended`](examples/recommended/index.html)。拖宽阅读舱，核对实际正文宽度何时停止增长，再按编号查询。
- [`principle/book-fit-content/avoid`](examples/avoid/index.html)。字段与容器一起无限拉宽。
- [`principle/book-fit-content/comparison`](examples/comparison/index.html)。拖宽阅读舱，核对实际正文宽度何时停止增长，再按编号查询。 对照观察：字段与容器一起无限拉宽。

## 把验收条件带回业务

长内容须限宽，短内容不必占满，单独测试增长和断字。

## 相关规则与源码

[Form 间距系统](#/knowledge/recipe/book-form-spacing) · [固定、限宽和流体按内容选用](#/knowledge/principle/book-grid-width) · [分别调整组件文字与内距](#/knowledge/principle/book-independent-sizing) · [内容限宽与独立比例](#/knowledge/pattern/book-width-fit) · [组件宽度与内容匹配](#/knowledge/quality-rule/book-responsive-width) · [Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Spacing](../../shared/quality-book/Spacing.jsx)

## 来源

- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 65 · local-book:refactoring-ui-book#page=72
- Adam Wathan & Steve Schoger · 不必填满整个屏幕 · 印刷页 70 · local-book:refactoring-ui-book#page=77

[原始记录与字段证据](references/sources.json)

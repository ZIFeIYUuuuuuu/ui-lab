# 从宽裕留白逐步收紧

先让元素有空间，再按实际内容和信息密度收紧。

## 适用情境与理由

初版布局、过于拥挤的页面

从宽松起步更容易看清哪些空间应保留。

## 实现与取舍

**MUST**　先让元素有空间，再按实际内容和信息密度收紧。

**SHOULD**　标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。

高密度仪表板有自己的信息优先级

## 操作与参数

本地工程示例：调整密度并填写字段。标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 紧凑排列　初始未选
- 印件名称　初始为空
- 纸张规格　初始为空

## 可运行实例

- [principle/book-start-spacious/recommended](examples/recommended/index.html)　标签、输入和错误属于同一组，组间距大于组内距，切换密度仍保留比例。
- [principle/book-start-spacious/avoid](examples/avoid/index.html)　相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。
- [principle/book-start-spacious/comparison](examples/comparison/index.html)　调整密度并填写字段

## 复验

1. 打开推荐案例，调整密度并填写字段。
2. 在反例上重复相同操作，检查是否出现以下现象：相邻字段与字段自己的说明距离相同，错误信息出现时分组更模糊。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-start-spacious/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 开始时留白过多 · 印刷页 56 · local-book:refactoring-ui-book#page=62
- Adam Wathan & Steve Schoger · 开始时留白过多 · 印刷页 58 · local-book:refactoring-ui-book#page=64

[原始记录与字段证据](references/sources.json)

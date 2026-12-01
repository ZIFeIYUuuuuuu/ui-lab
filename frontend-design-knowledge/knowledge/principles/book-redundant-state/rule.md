# 用双重线索表达状态

颜色与正负符号、图标、标签或明暗区别共同表达状态。

## 适用情境与理由

趋势、错误、活跃与确认状态

当用户难以区分色相时，信息仍能读出。

## 实现与取舍

**MUST**　颜色与正负符号、图标、标签或明暗区别共同表达状态。

**SHOULD**　当前项由字重、边线、aria-current 共同标记；状态同时显示文字。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

仅用色相区分当前项，灰度时难以判断。

颜色和图标同时缺少可访问名称时线索仍不足

## 操作与参数

本地工程示例：切换当前项，移除颜色后再辨认。当前项由字重、边线、aria-current 共同标记；状态同时显示文字。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 灰度查看　初始未选

## 可运行实例

- [principle/book-redundant-state/recommended](examples/recommended/index.html)　当前项由字重、边线、aria-current 共同标记；状态同时显示文字。
- [principle/book-redundant-state/avoid](examples/avoid/index.html)　仅用色相区分当前项，灰度时难以判断。
- [principle/book-redundant-state/comparison](examples/comparison/index.html)　切换当前项，移除颜色后再辨认

## 复验

1. 打开推荐案例，切换当前项，移除颜色后再辨认。
2. 在反例上重复相同操作，检查是否出现以下现象：仅用色相区分当前项，灰度时难以判断。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-color-scale、recipe/book-navigation-emphasis

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-redundant-state/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 146 · local-book:refactoring-ui-book#page=160
- Adam Wathan & Steve Schoger · 不要只依赖颜色 · 印刷页 147 · local-book:refactoring-ui-book#page=161

[原始记录与字段证据](references/sources.json)

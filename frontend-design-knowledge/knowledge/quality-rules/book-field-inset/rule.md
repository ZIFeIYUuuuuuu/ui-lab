# 嵌入控件边界与状态

在两种主题和焦点、禁用、错误等状态下确认输入区域及交互提示清楚。

## 适用情境与理由

input form

在两种主题和焦点、禁用、错误等状态下确认输入区域及交互提示清楚。

## 实现与取舍

**MUST**　在两种主题和焦点、禁用、错误等状态下确认输入区域及交互提示清楚。

**SHOULD**　凹入阴影仅用于内部；焦点由外轮廓表达，错误拥有文字关联。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

所有状态采用同一弱边界，错误缺少就近说明。

装饰性内影变化不能代替状态语义。

## 操作与参数

本地工程示例：改变主题并检查字段状态。凹入阴影仅用于内部；焦点由外轮廓表达，错误拥有文字关联。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 暗色　初始未选
- 锁定　初始未选
- 印量　初值 100

## 可运行实例

- [quality-rule/book-field-inset/recommended](examples/recommended/index.html)　凹入阴影仅用于内部；焦点由外轮廓表达，错误拥有文字关联。
- [quality-rule/book-field-inset/avoid](examples/avoid/index.html)　所有状态采用同一弱边界，错误缺少就近说明。
- [quality-rule/book-field-inset/comparison](examples/comparison/index.html)　改变主题并检查字段状态

## 复验

1. 打开推荐案例，改变主题并检查字段状态。
2. 在反例上重复相同操作，检查是否出现以下现象：所有状态采用同一弱边界，错误缺少就近说明。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-input-inset

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/quality-rule--book-field-inset/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 150 · local-book:refactoring-ui-book#page=164
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 155 · local-book:refactoring-ui-book#page=169
- Adam Wathan & Steve Schoger · 模拟光源 · 印刷页 157 · local-book:refactoring-ui-book#page=171
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 167 · local-book:refactoring-ui-book#page=182
- Adam Wathan & Steve Schoger · 即使是平面设计也可以有深度 · 印刷页 168 · local-book:refactoring-ui-book#page=183

[原始记录与字段证据](references/sources.json)

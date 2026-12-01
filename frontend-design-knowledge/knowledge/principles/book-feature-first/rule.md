# 从真实任务起步

先画一个能够完成任务的功能，再决定整体外壳。

## 适用情境与理由

产品早期、单条关键任务

真实的搜索条件和结果比预设导航更能揭示所需结构。

## 实现与取舍

**MUST**　先画一个能够完成任务的功能，再决定整体外壳。

**SHOULD**　首次使用给出实际创建表单，真实输入生成列表；过滤为空时提供清除过滤。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

首次无数据时仍只展示过滤器，缺少就地创建入口。

已明确要求对接的全局导航与合规框架仍需保留

## 操作与参数

本地工程示例：创建第一份本地校样，再搜索。首次使用给出实际创建表单，真实输入生成列表；过滤为空时提供清除过滤。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 校样名称　初始为空

## 可运行实例

- [principle/book-feature-first/recommended](examples/recommended/index.html)　首次使用给出实际创建表单，真实输入生成列表；过滤为空时提供清除过滤。
- [principle/book-feature-first/avoid](examples/avoid/index.html)　首次无数据时仍只展示过滤器，缺少就地创建入口。
- [principle/book-feature-first/comparison](examples/comparison/index.html)　创建第一份本地校样，再搜索

## 复验

1. 打开推荐案例，创建第一份本地校样，再搜索。
2. 在反例上重复相同操作，检查是否出现以下现象：首次无数据时仍只展示过滤器，缺少就地创建入口。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-feature-first/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 从功能开始，而不是从布局开始 · 印刷页 7 · local-book:refactoring-ui-book#page=7
- Adam Wathan & Steve Schoger · 从功能开始，而不是从布局开始 · 印刷页 9 · local-book:refactoring-ui-book#page=9

[原始记录与字段证据](references/sources.json)

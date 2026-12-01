# 为首次无数据建立独立路径

说明内容空缺，给明确下一步，斟酌隐藏尚无作用的过滤和标签。

## 适用情境与理由

首次创建和首次进入列表

空态是首次互动的一部分，用户还需要知道如何成功开始。

## 实现与取舍

**MUST**　说明内容空缺，给明确下一步，斟酌隐藏尚无作用的过滤和标签。

**SHOULD**　首次使用给出实际创建表单，真实输入生成列表；过滤为空时提供清除过滤。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

首次无数据时仍只展示过滤器，缺少就地创建入口。

加载、错误、权限和无结果要用不同状态

## 操作与参数

本地工程示例：创建第一份本地校样，再搜索。首次使用给出实际创建表单，真实输入生成列表；过滤为空时提供清除过滤。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 校样名称　初始为空

## 可运行实例

- [principle/book-empty-state/recommended](examples/recommended/index.html)　首次使用给出实际创建表单，真实输入生成列表；过滤为空时提供清除过滤。
- [principle/book-empty-state/avoid](examples/avoid/index.html)　首次无数据时仍只展示过滤器，缺少就地创建入口。
- [principle/book-empty-state/comparison](examples/comparison/index.html)　创建第一份本地校样，再搜索

## 复验

1. 打开推荐案例，创建第一份本地校样，再搜索。
2. 在反例上重复相同操作，检查是否出现以下现象：首次无数据时仍只展示过滤器，缺少就地创建入口。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-empty-state

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-empty-state/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 203 · local-book:refactoring-ui-book#page=219
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 204 · local-book:refactoring-ui-book#page=220
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 205 · local-book:refactoring-ui-book#page=221

[原始记录与字段证据](references/sources.json)

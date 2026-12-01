# 任务导向的空状态

解释当前缺少什么，提供明确下一步和有意义的标记。

## 适用情境与理由

核对 empty-state、table、card 的视觉分组及表面关系。

解释当前缺少什么，提供明确下一步和有意义的标记。

## 实现与取舍

**MUST**　解释当前缺少什么，提供明确下一步和有意义的标记。

**SHOULD**　首次使用给出实际创建表单，真实输入生成列表；过滤为空时提供清除过滤。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

首次无数据时仍只展示过滤器，缺少就地创建入口。

禁用、权限、错误和等待态应各自解释。

## 操作与参数

本地工程示例：创建第一份本地校样，再搜索。首次使用给出实际创建表单，真实输入生成列表；过滤为空时提供清除过滤。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 校样名称　初始为空

## 可运行实例

- [pattern/book-empty/recommended](examples/recommended/index.html)　首次使用给出实际创建表单，真实输入生成列表；过滤为空时提供清除过滤。
- [pattern/book-empty/avoid](examples/avoid/index.html)　首次无数据时仍只展示过滤器，缺少就地创建入口。
- [pattern/book-empty/comparison](examples/comparison/index.html)　创建第一份本地校样，再搜索

## 复验

1. 打开推荐案例，创建第一份本地校样，再搜索。
2. 在反例上重复相同操作，检查是否出现以下现象：首次无数据时仍只展示过滤器，缺少就地创建入口。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-empty-state

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--book-empty/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 203 · local-book:refactoring-ui-book#page=219
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 204 · local-book:refactoring-ui-book#page=220
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 205 · local-book:refactoring-ui-book#page=221
- Adam Wathan & Steve Schoger · 为默认设置充电 · 印刷页 192 · local-book:refactoring-ui-book#page=208

[原始记录与字段证据](references/sources.json)

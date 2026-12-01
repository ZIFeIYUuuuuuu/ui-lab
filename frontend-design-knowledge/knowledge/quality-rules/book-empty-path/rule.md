# 空状态下一步

分别加载首次空数据、搜索无结果、错误和权限场景，验证说明、可用动作和键盘顺序。

## 适用情境与理由

empty-state table

分别加载首次空数据、搜索无结果、错误和权限场景，验证说明、可用动作和键盘顺序。

## 实现与取舍

**MUST**　分别加载首次空数据、搜索无结果、错误和权限场景，验证说明、可用动作和键盘顺序。

**SHOULD**　首次空、过滤空与实际文件读取错误各有对应动作，填写名称即可在本地创建。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

把所有空结果写成相同文案，导入失败和无匹配时缺少针对性的说明。

无权限时不能承诺一键创建。

## 操作与参数

本地工程示例：建立校样或从本地文本导入，再筛选和恢复。首次空、过滤空与实际文件读取错误各有对应动作，填写名称即可在本地创建。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 访问模式　可编辑 / 只读
- 本地 JSON　选择本地文件
- 校样名称　初始为空

## 可运行实例

- [quality-rule/book-empty-path/recommended](examples/recommended/index.html)　首次空、过滤空与实际文件读取错误各有对应动作，填写名称即可在本地创建。
- [quality-rule/book-empty-path/avoid](examples/avoid/index.html)　把所有空结果写成相同文案，导入失败和无匹配时缺少针对性的说明。
- [quality-rule/book-empty-path/comparison](examples/comparison/index.html)　建立校样或从本地文本导入，再筛选和恢复

## 复验

1. 打开推荐案例，建立校样或从本地文本导入，再筛选和恢复。
2. 在反例上重复相同操作，检查是否出现以下现象：把所有空结果写成相同文案，导入失败和无匹配时缺少针对性的说明。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 关联知识

recipe/book-empty-state

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/quality-rule--book-empty-path/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 203 · local-book:refactoring-ui-book#page=219
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 204 · local-book:refactoring-ui-book#page=220
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 205 · local-book:refactoring-ui-book#page=221
- Adam Wathan & Steve Schoger · 为默认设置充电 · 印刷页 192 · local-book:refactoring-ui-book#page=208

[原始记录与字段证据](references/sources.json)

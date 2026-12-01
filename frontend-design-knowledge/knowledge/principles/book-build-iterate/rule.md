# 用真实功能暴露边缘情况

做出最小可用版本，在真实输入下逐项迭代。

## 适用情境与理由

暂未掌握数据形态的新功能

日历冲突、字段尺寸等问题从实际交互中更容易识别。

## 实现与取舍

**MUST**　做出最小可用版本，在真实输入下逐项迭代。

**SHOULD**　按实际表单输入检查同一时段的冲突，并保留已经安排的任务。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

只处理首次成功路径，相同时段可以被重复加入。

有安全、数据迁移或无障碍硬约束的工作需提前验证

## 操作与参数

本地工程示例：安排校对时段并尝试重复预约。按实际表单输入检查同一时段的冲突，并保留已经安排的任务。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 校样名称　初始为空
- 开始时间　初值 09:00

## 可运行实例

- [principle/book-build-iterate/recommended](examples/recommended/index.html)　按实际表单输入检查同一时段的冲突，并保留已经安排的任务。
- [principle/book-build-iterate/avoid](examples/avoid/index.html)　只处理首次成功路径，相同时段可以被重复加入。
- [principle/book-build-iterate/comparison](examples/comparison/index.html)　安排校对时段并尝试重复预约

## 复验

1. 打开推荐案例，安排校对时段并尝试重复预约。
2. 在反例上重复相同操作，检查是否出现以下现象：只处理首次成功路径，相同时段可以被重复加入。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-build-iterate/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 不要设计太多 · 印刷页 13 · local-book:refactoring-ui-book#page=15
- Adam Wathan & Steve Schoger · 不要设计太多 · 印刷页 16 · local-book:refactoring-ui-book#page=18

[原始记录与字段证据](references/sources.json)

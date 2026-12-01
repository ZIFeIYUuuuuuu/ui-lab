# 时长由任务频率和对象决定

作者强调交互动效应保持短促，通过比较快慢判断等待感。

## 适用情境与理由

普通产品界面的局部状态变更

用实际输入事件到可见反馈的间隔验收，分开反馈和形状收尾时间。

## 实现与取舍

**MUST**　用实际输入事件到可见反馈的间隔验收，分开反馈和形状收尾时间。

**SHOULD**　根据输入条件检查实际反馈和持续时间。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

为所有动效统一极短或极长值，忽略用途与行程。 对不同条件套用相同的动效决策。

给复杂大对象套同一短时长会出现视觉跳变。

## 操作与参数

本地工程示例：改变使用频率和对象条件。根据输入条件检查实际反馈和持续时间。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 交互意图　解释空间 / 提示错误 / 精确输入
- 当前状态　关闭 / 打开
- 目标状态　打开 / 关闭
- 元素类型　Popover / Dialog / 按钮
- 使用频率　低频 / 高频
- 动画方向　从下 / 从上 / 从左 / 从右
- 运动方式　平移 / 小幅缩放

## 可运行实例

- [principle/map-emil-7-practical-animation-tips-7/recommended](examples/recommended/index.html)　根据输入条件检查实际反馈和持续时间。
- [principle/map-emil-7-practical-animation-tips-7/avoid](examples/avoid/index.html)　对不同条件套用相同的动效决策。
- [principle/map-emil-7-practical-animation-tips-7/comparison](examples/comparison/index.html)　改变使用频率和对象条件

## 复验

1. 打开推荐案例，改变使用频率和对象条件。
2. 在反例上重复相同操作，检查是否出现以下现象：对不同条件套用相同的动效决策。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-emil-7-practical-animation-tips-7/results.json)

## 来源与定位

- Emil Kowalski · 6. Keep your animations fast · https://emilkowal.ski/ui/7-practical-animation-tips#6.-keep-your-animations-fast

[原始记录与字段证据](references/sources.json)

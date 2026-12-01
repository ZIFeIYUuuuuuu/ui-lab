# 用快速往返动作评审 A/B

练习要求迅速开关两份菜单并比较中断表现。

## 适用情境与理由

候选方案终态一致但过程手感不同

用相同步骤、输入节奏和计量口径观察两种实现，记录是否能接手与是否跳帧。

## 实现与取舍

**MUST**　用相同步骤、输入节奏和计量口径观察两种实现，记录是否能接手与是否跳帧。

**SHOULD**　在同一控件上往返操作，记录具体对象、差异和复验步骤。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

仅以静态截图相似度选出所谓更流畅的打开动画。 只保留总体印象，难以按同一对象与动作重现判断。

单次动作不能代表持续使用，结果受设备与动作节奏影响。

## 操作与参数

本地工程示例：记录一次实际对照观察。在同一控件上往返操作，记录具体对象、差异和复验步骤。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 对象、观察到的差异及复验步骤　初始为空

## 可运行实例

- [principle/map-emil-train-your-judgement-9/recommended](examples/recommended/index.html)　在同一控件上往返操作，记录具体对象、差异和复验步骤。
- [principle/map-emil-train-your-judgement-9/avoid](examples/avoid/index.html)　只保留总体印象，难以按同一对象与动作重现判断。
- [principle/map-emil-train-your-judgement-9/comparison](examples/comparison/index.html)　记录一次实际对照观察

## 复验

1. 打开推荐案例，记录一次实际对照观察。
2. 在反例上重复相同操作，检查是否出现以下现象：只保留总体印象，难以按同一对象与动作重现判断。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-emil-train-your-judgement-9/results.json)

## 来源与定位

- Emil Kowalski · Handling interruptions · https://emilkowal.ski/ui/train-your-judgement#handling-interruptions

[原始记录与字段证据](references/sources.json)

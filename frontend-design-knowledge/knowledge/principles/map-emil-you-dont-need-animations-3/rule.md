# 高频入口优先考虑立即反馈

作者以常用命令入口即时打开为例，说明用户使用越频繁，反复等待越容易造成负担。

## 适用情境与理由

键盘高频调用、逐项浏览和实时输入

用任务频率与是否需要解释空间变更做决策，默认先比较瞬时状态切换。

## 实现与取舍

**MUST**　用任务频率与是否需要解释空间变更做决策，默认先比较瞬时状态切换。

**SHOULD**　连续激活入口并观察命令响应。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

把首次 onboarding 的大幅入场复用到每次打开的命令面板。 每次重复操作都需等待装饰过渡。

即时切换效率高，复杂结构变化可能需要更短的定位提示。

## 操作与参数

本地工程示例：重复操作高频入口。连续激活入口并观察命令响应。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-emil-you-dont-need-animations-3/recommended](examples/recommended/index.html)　连续激活入口并观察命令响应。
- [principle/map-emil-you-dont-need-animations-3/avoid](examples/avoid/index.html)　每次重复操作都需等待装饰过渡。
- [principle/map-emil-you-dont-need-animations-3/comparison](examples/comparison/index.html)　重复操作高频入口

## 复验

1. 打开推荐案例，重复操作高频入口。
2. 在反例上重复相同操作，检查是否出现以下现象：每次重复操作都需等待装饰过渡。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-emil-you-dont-need-animations-3/results.json)

## 来源与定位

- Emil Kowalski · Frequency of use · https://emilkowal.ski/ui/you-dont-need-animations#frequency-of-use

[原始记录与字段证据](references/sources.json)

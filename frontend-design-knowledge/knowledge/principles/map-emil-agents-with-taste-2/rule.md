# 把审美判断写成可观察的差异

作者要求能说明哪个过渡更好以及原因，把判断转写成 Agent 可用的规则。

## 适用情境与理由

用 AI 编写或审查产品交互

固定任务和内容进行有证据的 A/B 走查，把具体现象归纳到规则，并列例外。

## 实现与取舍

**MUST**　固定任务和内容进行有证据的 A/B 走查，把具体现象归纳到规则，并列例外。

**SHOULD**　在同一控件上往返操作，记录具体对象、差异和复验步骤。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

只把“要有高级感”交给 Agent 并用主观评分验收。 只保留总体印象，难以按同一对象与动作重现判断。

示例过窄时 AI 可能把局部取舍当成通用标准。

## 操作与参数

本地工程示例：记录一次实际对照观察。在同一控件上往返操作，记录具体对象、差异和复验步骤。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 对象、观察到的差异及复验步骤　初始为空

## 可运行实例

- [principle/map-emil-agents-with-taste-2/recommended](examples/recommended/index.html)　在同一控件上往返操作，记录具体对象、差异和复验步骤。
- [principle/map-emil-agents-with-taste-2/avoid](examples/avoid/index.html)　只保留总体印象，难以按同一对象与动作重现判断。
- [principle/map-emil-agents-with-taste-2/comparison](examples/comparison/index.html)　记录一次实际对照观察

## 复验

1. 打开推荐案例，记录一次实际对照观察。
2. 在反例上重复相同操作，检查是否出现以下现象：只保留总体印象，难以按同一对象与动作重现判断。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-emil-agents-with-taste-2/results.json)

## 来源与定位

- Emil Kowalski · Transferring taste · https://emilkowal.ski/ui/agents-with-taste#transferring-taste

[原始记录与字段证据](references/sources.json)

# 让确认页的视觉重点回到动作

作者减弱投票确认气泡的色彩和高亮，让底部按钮成为下一步入口。

## 适用情境与理由

需要在结果预览中明确唯一下一步时

保持内容可读，用更小的对比和更少的运动给次要提示降权。

## 实现与取舍

**MUST**　保持内容可读，用更小的对比和更少的运动给次要提示降权。

**SHOULD**　保留选项名称与当前状态，确认阶段把最高显著性给提交按钮。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

所有选项、装饰和主按钮用同样高饱和度闪动。 候选项和确认按钮同时使用高饱和填充，难以识别下一步。

过度褪色可能丢失被选中的语义或文字对比。

## 操作与参数

本地工程示例：选择封面并确认投票。保留选项名称与当前状态，确认阶段把最高显著性给提交按钮。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-making-fun-interfaces-4/recommended](examples/recommended/index.html)　保留选项名称与当前状态，确认阶段把最高显著性给提交按钮。
- [principle/map-wxad-making-fun-interfaces-4/avoid](examples/avoid/index.html)　候选项和确认按钮同时使用高饱和填充，难以识别下一步。
- [principle/map-wxad-making-fun-interfaces-4/comparison](examples/comparison/index.html)　选择封面并确认投票

## 复验

1. 打开推荐案例，选择封面并确认投票。
2. 在反例上重复相同操作，检查是否出现以下现象：候选项和确认按钮同时使用高饱和填充，难以识别下一步。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-making-fun-interfaces-4/results.json)

## 来源与定位

- Aragakey. · 确认 · https://wxad.design/abc/making-fun-interfaces#%E7%A1%AE%E8%AE%A4

[原始记录与字段证据](references/sources.json)

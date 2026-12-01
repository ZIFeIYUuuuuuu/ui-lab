# 区分按下预反馈和真实选中

案例将手指或指针仍按住时的局部变化与最终控件状态区分。

## 适用情境与理由

需要让按钮、开关的即时反馈和提交结果独立时

案例将手指或指针仍按住时的局部变化与最终控件状态区分。

## 实现与取舍

**MUST**　视觉按压随按下与松手切换，状态更新遵循激活或取消规则。

**SHOULD**　原生 click 提交本地选择，按压只提供预反馈，结果装饰随实际计数变化。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

请求还在等待时用成功色永久标记选中。 在指针按下时提前更新计数，即使移出取消仍被计入。

强烈按压会被误认成操作已经完成。

## 操作与参数

本地工程示例：按下、移出和激活投票按钮。原生 click 提交本地选择，按压只提供预反馈，结果装饰随实际计数变化。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [interaction/map-wxad-functional-motion-5/recommended](examples/recommended/index.html)　原生 click 提交本地选择，按压只提供预反馈，结果装饰随实际计数变化。
- [interaction/map-wxad-functional-motion-5/avoid](examples/avoid/index.html)　在指针按下时提前更新计数，即使移出取消仍被计入。
- [interaction/map-wxad-functional-motion-5/comparison](examples/comparison/index.html)　按下、移出和激活投票按钮

## 复验

1. 打开推荐案例，按下、移出和激活投票按钮。
2. 在反例上重复相同操作，检查是否出现以下现象：在指针按下时提前更新计数，即使移出取消仍被计入。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/interaction--map-wxad-functional-motion-5/results.json)

## 来源与定位

- Aragakey. · 细致的交互反馈：Checkbox / Switch · https://wxad.design/abc/functional-motion#%E7%BB%86%E8%87%B4%E7%9A%84%E4%BA%A4%E4%BA%92%E5%8F%8D%E9%A6%88%EF%BC%9Acheckbox-%2F-switch

[原始记录与字段证据](references/sources.json)

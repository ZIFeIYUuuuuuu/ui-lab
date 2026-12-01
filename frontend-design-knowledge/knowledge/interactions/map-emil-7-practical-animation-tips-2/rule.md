# 按下即时响应，业务结果另行反馈

作者以按钮缩放和其它即时线索说明界面应及时承接操作。

## 适用情境与理由

有明确激活行为、且即时反馈能降低不确定性时

作者以按钮缩放和其它即时线索说明界面应及时承接操作。

## 实现与取舍

**MUST**　将 pointer active 与提交状态拆开，触控、键盘和减少动态时仍提供可见反馈。

**SHOULD**　原生 click 提交本地选择，按压只提供预反馈，结果装饰随实际计数变化。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

按钮在服务器失败后还继续显示已保存。 在指针按下时提前更新计数，即使移出取消仍被计入。

图标或触区过小，明显缩放会削弱阅读或目标稳定性。

## 操作与参数

本地工程示例：按下、移出和激活投票按钮。原生 click 提交本地选择，按压只提供预反馈，结果装饰随实际计数变化。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [interaction/map-emil-7-practical-animation-tips-2/recommended](examples/recommended/index.html)　原生 click 提交本地选择，按压只提供预反馈，结果装饰随实际计数变化。
- [interaction/map-emil-7-practical-animation-tips-2/avoid](examples/avoid/index.html)　在指针按下时提前更新计数，即使移出取消仍被计入。
- [interaction/map-emil-7-practical-animation-tips-2/comparison](examples/comparison/index.html)　按下、移出和激活投票按钮

## 复验

1. 打开推荐案例，按下、移出和激活投票按钮。
2. 在反例上重复相同操作，检查是否出现以下现象：在指针按下时提前更新计数，即使移出取消仍被计入。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/interaction--map-emil-7-practical-animation-tips-2/results.json)

## 来源与定位

- Emil Kowalski · 1. Scale your buttons · https://emilkowal.ski/ui/7-practical-animation-tips#1.-scale-your-buttons

[原始记录与字段证据](references/sources.json)

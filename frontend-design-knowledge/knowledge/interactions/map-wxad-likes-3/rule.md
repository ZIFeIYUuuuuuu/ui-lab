# 投票粒子与计数要有因果关系

点亮粒子最终汇聚到票数附近，随后数字变化，用空间和时序连接投票动作与结果。

## 适用情境与理由

低频、用户重视的投票或提交确认

点亮粒子最终汇聚到票数附近，随后数字变化，用空间和时序连接投票动作与结果。

## 实现与取舍

**MUST**　先让控件有按压反馈；结果真实确认后再更新计数和装饰动画。

**SHOULD**　原生 click 提交本地选择，按压只提供预反馈，结果装饰随实际计数变化。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

网络失败仍播放成功汇聚并先加票。 在指针按下时提前更新计数，即使移出取消仍被计入。

庆祝动效可能抢占内容，避免让数据更新依赖装饰完成。

## 操作与参数

本地工程示例：按下、移出和激活投票按钮。原生 click 提交本地选择，按压只提供预反馈，结果装饰随实际计数变化。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [interaction/map-wxad-likes-3/recommended](examples/recommended/index.html)　原生 click 提交本地选择，按压只提供预反馈，结果装饰随实际计数变化。
- [interaction/map-wxad-likes-3/avoid](examples/avoid/index.html)　在指针按下时提前更新计数，即使移出取消仍被计入。
- [interaction/map-wxad-likes-3/comparison](examples/comparison/index.html)　按下、移出和激活投票按钮

## 复验

1. 打开推荐案例，按下、移出和激活投票按钮。
2. 在反例上重复相同操作，检查是否出现以下现象：在指针按下时提前更新计数，即使移出取消仍被计入。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/interaction--map-wxad-likes-3/results.json)

## 来源与定位

- Aragakey. · 评选 24 · https://wxad.design/abc/likes#%E8%AF%84%E9%80%89-24

[原始记录与字段证据](references/sources.json)

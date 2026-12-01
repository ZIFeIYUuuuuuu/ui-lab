# 模拟惯性滚动要验证低帧率

作者报告 transform 模拟在低电量降帧时会卡顿，手感也与原生滚动有差异。

## 适用情境与理由

只有产品结构确实要求模拟滚动时

作者报告 transform 模拟在低电量降帧时会卡顿，手感也与原生滚动有差异。

## 实现与取舍

**MUST**　用真机检查中断、长列表、滚动边界和省电场景，再对比原生机制。

**SHOULD**　以真实时间间隔积分减速位置；记录实际帧间隔，支持新输入打断惯性。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

常规长文页拿自写 transform 全面替换原生滚动。 每次更新推进固定“每帧”距离，降低刷新频率就缩短相同时间内的位移。

自实现需要承担滚动、键盘、性能和辅助技术责任。

## 操作与参数

本地工程示例：降低更新频率，再拖动长列表。以真实时间间隔积分减速位置；记录实际帧间隔，支持新输入打断惯性。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 目标更新率　60 Hz / 15 Hz

## 可运行实例

- [technique/map-wxad-scroll-mock-6/recommended](examples/recommended/index.html)　以真实时间间隔积分减速位置；记录实际帧间隔，支持新输入打断惯性。
- [technique/map-wxad-scroll-mock-6/avoid](examples/avoid/index.html)　每次更新推进固定“每帧”距离，降低刷新频率就缩短相同时间内的位移。
- [technique/map-wxad-scroll-mock-6/comparison](examples/comparison/index.html)　降低更新频率，再拖动长列表

## 复验

1. 打开推荐案例，降低更新频率，再拖动长列表。
2. 在反例上重复相同操作，检查是否出现以下现象：每次更新推进固定“每帧”距离，降低刷新频率就缩短相同时间内的位移。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/technique--map-wxad-scroll-mock-6/results.json)

## 来源与定位

- Aragakey. · 模拟存在的问题 · https://wxad.design/abc/scroll-mock#%E6%A8%A1%E6%8B%9F%E5%AD%98%E5%9C%A8%E7%9A%84%E9%97%AE%E9%A2%98

[原始记录与字段证据](references/sources.json)

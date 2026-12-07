# 投票粒子与计数要有因果关系

点投票时如果彩屑先飞、数字稍后变化，失败时用户已经收到成功信号了。

## 把交互拆成可判断的状态

立即反馈手势，然后用一次成功的计数变化驱动一次装饰粒子。撤销、取消和失败可以有自己的反馈。不要复用庆祝动画。这份课例从 12 票开始，依次激活、撤回即可对照计数 12 → 13 → 12 与装饰触发次数。推荐面的上一批粒子会短暂退场，撤回没有重新发射。联网产品的失败响应应另外验证。

## 适用边界

庆祝动效可能抢占内容，避免让数据更新依赖装饰完成。

## 打开对应实例

赞同后撤回，核对票数和仍然可见的投票粒子。

- [`interaction/map-wxad-likes-3/recommended`](examples/recommended/index.html)。赞同后撤回，核对票数和仍然可见的投票粒子。
- [`interaction/map-wxad-likes-3/avoid`](examples/avoid/index.html)。撤回后保留本次粒子，视觉结果与业务状态发生脱节。
- [`interaction/map-wxad-likes-3/comparison`](examples/comparison/index.html)。赞同后撤回，核对票数和仍然可见的投票粒子。 对照观察：撤回后保留本次粒子，视觉结果与业务状态发生脱节。

## 把验收条件带回业务

激活一次再撤回，推荐面立即回到 12 票，上一批粒子有短暂退场。反例撤回时会发射第二次。

## 相关规则与源码

[区分按下预反馈和真实选中](#/knowledge/interaction/map-wxad-functional-motion-5) · [按下即时响应，业务结果另行反馈](#/knowledge/interaction/map-emil-7-practical-animation-tips-2)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

[V3 操作录屏](../../../reports/quality-evolution/evidence/iteration-1-motion/map-wxad-likes-3--recommended.webm)

## 来源

- Aragakey. · 评选 24 · [原文位置](https://wxad.design/abc/likes#%E8%AF%84%E9%80%89-24)

[原始记录与字段证据](references/sources.json)

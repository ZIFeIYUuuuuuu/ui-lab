# 描述可复验的设计因果

复盘说“换用这个动效后体验变好了”，下次换一款组件时，很难知道究竟能复用哪个设计决定。

## 迁移前先弄清它解决什么

对照同一件任务的两个行为，找出触发状态、对象与用户代价。写出可重做的操作和失败现象，再补一个边界条件防止错误推广。

## 适用边界

评价会受经验和场景影响，需要实际反馈校正。

## 试出两种做法的差别

关闭第一条签收通知，读取第二条的实际位置差，再重置复验。

- [`principle/map-emil-developing-taste-3/recommended`](examples/recommended/index.html)。关闭第一条签收通知，读取第二条的实际位置差，再重置复验。
- [`principle/map-emil-developing-taste-3/avoid`](examples/avoid/index.html)。关闭后不保留原通知占位，后续内容会上移。
- [`principle/map-emil-developing-taste-3/comparison`](examples/comparison/index.html)。关闭第一条签收通知，读取第二条的实际位置差，再重置复验。 对照观察：关闭后不保留原通知占位，后续内容会上移。

## 这次在页面上核对什么

给出可复验因果、替代解释与例外，而不是只提交观察文本。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-emil-developing-taste-3/results.json)

## 来源

- Emil Kowalski · Think about why you like something · [原文位置](https://emilkowal.ski/ui/developing-taste#think-about-why-you-like-something)

[原始记录与字段证据](references/sources.json)

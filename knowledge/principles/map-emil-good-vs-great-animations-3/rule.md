# 曲线要匹配进入和在场移动

两个动作都需要移动同样远，页面想用同一个三百毫秒兜底。一个刚从屏外出现，另一个已在视野内，读感却不同。

## 迁移前先弄清它解决什么

将距离和时长固定，比较起步与到位的速度分布。出现时让用户尽早看懂方向，屏内移动则需要可跟踪的路径。实际测试要留意短距离中的慢起步是否吞掉反馈。

## 适用边界

强曲线会让长距离对象速度突变；具体形状还需可视验证。

## 打开对应实例

切换进入与在场移动，往返查看印张并比较曲线减速。

- [`principle/map-emil-good-vs-great-animations-3/recommended`](examples/recommended/index.html)。切换进入与在场移动，往返查看印张并比较曲线减速。
- [`principle/map-emil-good-vs-great-animations-3/avoid`](examples/avoid/index.html)。两种动作都使用匀速。
- [`principle/map-emil-good-vs-great-animations-3/comparison`](examples/comparison/index.html)。切换进入与在场移动，往返查看印张并比较曲线减速。 对照观察：两种动作都使用匀速。

## 把验收条件带回业务

固定距离时长只换曲线，比较开始时间和到位感。


## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-emil-good-vs-great-animations-3/results.json)

## 来源

- Emil Kowalski · Use the right easing · [原文位置](https://emilkowal.ski/ui/good-vs-great-animations#use-the-right-easing)

[原始记录与字段证据](references/sources.json)

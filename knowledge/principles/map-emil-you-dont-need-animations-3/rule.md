# 高频入口优先考虑立即反馈

一天要用几十次的快速入口，每次都等提示层完整入场，累积下来比单次动画看起来更长。

## 迁移前先弄清它解决什么

记录操作发生到可开始下一步的时间。先比较同步反馈，仅在用户需要方向或对象变化线索时保留短过渡，高频重复路径应允许立即执行。

## 适用边界

即时切换效率高，复杂结构变化可能需要更短的定位提示。

## 亲手复验

先聚焦「待处理」，连按右方向键，立刻操作当前栏目唯一的动作。推荐不等待。反例的 340 ms 入场一并锁住内容按钮，重复切换会延后这次可用时机。

- [`principle/map-emil-you-dont-need-animations-3/recommended`](examples/recommended/index.html)。连续切换工作区并立即输入，核对批注来自哪个工作区。
- [`principle/map-emil-you-dont-need-animations-3/avoid`](examples/avoid/index.html)。高频切换仍反复播放进入动画。
- [`principle/map-emil-you-dont-need-animations-3/comparison`](examples/comparison/index.html)。连续切换工作区并立即输入，核对批注来自哪个工作区。 对照观察：高频切换仍反复播放进入动画。

三栏独立复用原生按钮与 tablist 语义。减弱动态时取消位移与等待，在两侧确认任务仍可做。

## 相关规则与源码

[高频入口减少过渡](#/knowledge/principle/frequent-actions) · [时长由任务频率和对象决定](#/knowledge/principle/map-emil-7-practical-animation-tips-7)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Emil Kowalski · Frequency of use · [原文位置](https://emilkowal.ski/ui/you-dont-need-animations#frequency-of-use)

[原始记录与字段证据](references/sources.json)

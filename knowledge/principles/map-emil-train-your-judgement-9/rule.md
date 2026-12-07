# 用快速往返动作评审 A/B

两个抽屉的最终截图完全相同，评审想选一个作为开关的默认实现。

## 迁移前先弄清它解决什么

按同一节奏快速往返触发两边，包括反转时刻和最终输入。记录用户哪一刻已经能继续任务，另看有没有跳回旧端点。连续两三轮比一次慢慢观看更容易暴露错误。

## 适用边界

单次动作不能代表持续使用，结果受设备与动作节奏影响。

## 试出两种做法的差别

来回切换 A、B，观察同一内容以两种速度出现，再揭晓。

- [`principle/map-emil-train-your-judgement-9/recommended`](examples/recommended/index.html)。来回切换 A、B，观察同一内容以两种速度出现，再揭晓。
- [`principle/map-emil-train-your-judgement-9/avoid`](examples/avoid/index.html)。评审以前已显示两组速度，会干扰盲评。
- [`principle/map-emil-train-your-judgement-9/comparison`](examples/comparison/index.html)。来回切换 A、B，观察同一内容以两种速度出现，再揭晓。 对照观察：评审以前已显示两组速度，会干扰盲评。

## 这次在页面上核对什么

快速往返一次只能做现场发现，配相同输入节奏与直接可见的差异。

## 相关规则与源码

[过渡中保持继续操作的能力](#/knowledge/principle/map-wxad-making-fluid-interfaces-3) · [用慢放定位状态衔接失败](#/knowledge/technique/map-wxad-interactive-design-in-ai-13) · [过渡允许即时反向输入](#/knowledge/technique/map-emil-great-animations-7)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-emil-train-your-judgement-9/results.json)

## 来源

- Emil Kowalski · Handling interruptions · [原文位置](https://emilkowal.ski/ui/train-your-judgement#handling-interruptions)

[原始记录与字段证据](references/sources.json)

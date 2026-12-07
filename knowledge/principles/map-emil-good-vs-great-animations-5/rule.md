# 装饰性指针反馈可以用弹簧插值

鼠标刚转弯，跟随的装饰点立刻折成直角，像一根硬指针。

## 迁移前先弄清它解决什么

记录真实目标坐标，把弹簧插值留给视觉副本。选择阻尼控制超调，关闭装饰时也要回收计算。控件命中和选择继续使用实际指针位置。

## 适用边界

弹簧有追随延迟；用户在读精确坐标时不能加同样滞后。

## 试出两种做法的差别

沿稿纸移动星形指针，逐行勾选已核字段。暂停并恢复反馈，比较停笔时的弹性收尾。

- [`principle/map-emil-good-vs-great-animations-5/recommended`](examples/recommended/index.html)。沿稿纸移动星形指针，逐行勾选已核字段。暂停并恢复反馈，比较停笔时的弹性收尾。
- [`principle/map-emil-good-vs-great-animations-5/avoid`](examples/avoid/index.html)。相同星标直接跟随系统指针，没有弹性收尾。
- [`principle/map-emil-good-vs-great-animations-5/comparison`](examples/comparison/index.html)。沿稿纸移动星形指针，逐行勾选已核字段。暂停并恢复反馈，比较停笔时的弹性收尾。 对照观察：相同星标直接跟随系统指针，没有弹性收尾。

## 这次在页面上核对什么

可独立调整弹簧阻尼，确认装饰层不阻滞真实指针。

## 相关规则与源码

[用不同响应速度表现拖尾](#/knowledge/principle/map-wxad-trail-3)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [usePointerTarget](../../shared/quality-motion/usePointerTarget.jsx)

[V3 操作录屏](../../../reports/quality-evolution/evidence/iteration-1-motion/map-emil-good-vs-great-animations-5--recommended.webm)

## 来源

- Emil Kowalski · Spring-based interactions · [原文位置](https://emilkowal.ski/ui/good-vs-great-animations#spring-based-interactions)

[原始记录与字段证据](references/sources.json)

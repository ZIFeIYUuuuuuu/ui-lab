# 相邻工具提示首次延迟、后续立即

鼠标第一次停到工具上时，稍候才提示比较自然。已经进入工具组再横移时，反复等待同样的时间像是卡顿。

## 把交互拆成可判断的状态

让组的进入等待和再次移入共用时钟状态。键盘触发也要有明确的延迟策略。观察第一次可见时刻、切换后可见时刻和离组后重新进入。

## 适用边界

把宽限跨组共用会出现不相关内容；触屏不能只靠悬停。

## 打开对应实例

第一次悬停，再迅速进入相邻工具，读出两次等待时间。

- [`interaction/map-emil-7-practical-animation-tips-4/recommended`](examples/recommended/index.html)。第一次悬停，再迅速进入相邻工具，读出两次等待时间。
- [`interaction/map-emil-7-practical-animation-tips-4/avoid`](examples/avoid/index.html)。每次换工具都要重新等待完整延迟。
- [`interaction/map-emil-7-practical-animation-tips-4/comparison`](examples/comparison/index.html)。第一次悬停，再迅速进入相邻工具，读出两次等待时间。 对照观察：每次换工具都要重新等待完整延迟。

## 把验收条件带回业务

首入和后续等待时间必须实测，和共享提示容器的职责区分。

## 相关规则与源码

[相邻工具共享提示层和短宽限](#/knowledge/pattern/map-wxad-springen-16)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [TooltipExperiments](../../shared/quality-motion/TooltipExperiments.jsx)

## 来源

- Emil Kowalski · 3. Don’t delay subsequent tooltips · [原文位置](https://emilkowal.ski/ui/7-practical-animation-tips#3.-don%E2%80%99t-delay-subsequent-tooltips)

[原始记录与字段证据](references/sources.json)

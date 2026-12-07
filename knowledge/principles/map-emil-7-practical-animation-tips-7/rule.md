# 时长由任务频率和对象决定

侧栏的大面积切换和常点的图标若共享同一个时长，小动作显得拖延，大变化又可能跳得太快。

## 迁移前先弄清它解决什么

先问反馈是否阻塞下一步，再按对象面积、距离和使用频率确定收尾时间。以输入到第一个可见信号的间隔检查即时性，另测视觉变化结束时刻。

## 适用边界

给复杂大对象套同一短时长会出现视觉跳变。

## 亲手复验

分别按标记已校对、展开票据详情，并看「反馈帧」与「形状收尾」。再隔半拍连按两者，核对末次命令完成。

- [`principle/map-emil-7-practical-animation-tips-7/recommended`](examples/recommended/index.html)。选择快速浏览或首次展开，开合工单参数并读取真实经过时间。
- [`principle/map-emil-7-practical-animation-tips-7/avoid`](examples/avoid/index.html)。两类任务均使用较长展开时间。
- [`principle/map-emil-7-practical-animation-tips-7/comparison`](examples/comparison/index.html)。选择快速浏览或首次展开，开合工单参数并读取真实经过时间。 对照观察：两类任务均使用较长展开时间。

用第一帧观察到状态文字的时刻近似呈现反馈。在本实验 12px 与 108px 的行程对应 90 ms／250 ms，数字应按界面目的复测，非全局规范。

## 相关规则与源码

[高频入口减少过渡](#/knowledge/principle/frequent-actions) · [高频入口优先考虑立即反馈](#/knowledge/principle/map-emil-you-dont-need-animations-3)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Emil Kowalski · 6. Keep your animations fast · [原文位置](https://emilkowal.ski/ui/7-practical-animation-tips#6.-keep-your-animations-fast)

[原始记录与字段证据](references/sources.json)

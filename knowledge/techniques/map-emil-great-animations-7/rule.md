# 过渡允许即时反向输入

抽屉还没完全打开就点关闭，如果总先跳到全开端点再倒放，会出现肉眼可见的抽动。

## 实现从哪里入手

把当前变换值作为反向的起点。中断时保留当前视觉进度，取消旧过渡并对新目标收敛。用相邻帧的位置差验证连续性，检查重复反向后是否遗留旧回调。

## 适用边界

业务提交与过渡中断应使用不同生命周期。

## 在样例中找这条线索

快速连续激活目录图标，观察折叠轨迹根据新状态反向。

- [`technique/map-emil-great-animations-7/recommended`](examples/recommended/index.html)。快速连续激活目录图标，观察折叠轨迹根据新状态反向。
- [`technique/map-emil-great-animations-7/avoid`](examples/avoid/index.html)。过长的收尾使快速操作后的图标与菜单短时脱节。
- [`technique/map-emil-great-animations-7/comparison`](examples/comparison/index.html)。快速连续激活目录图标，观察折叠轨迹根据新状态反向。 对照观察：过长的收尾使快速操作后的图标与菜单短时脱节。

## 迁移后的复验

用极短间隔反向并测实际位置跳动，不仅验证终态。

## 相关规则与源码

[过渡中保持继续操作的能力](#/knowledge/principle/map-wxad-making-fluid-interfaces-3) · [用慢放定位状态衔接失败](#/knowledge/technique/map-wxad-interactive-design-in-ai-13) · [用快速往返动作评审 A/B](#/knowledge/principle/map-emil-train-your-judgement-9)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

[V3 操作录屏](../../../reports/quality-evolution/evidence/iteration-1-motion/map-emil-great-animations-7--recommended.webm)

## 来源

- Emil Kowalski · Great animations are interruptible · [原文位置](https://emilkowal.ski/ui/great-animations#great-animations-are-interruptible)

[原始记录与字段证据](references/sources.json)

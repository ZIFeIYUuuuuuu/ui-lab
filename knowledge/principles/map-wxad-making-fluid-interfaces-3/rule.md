# 过渡中保持继续操作的能力

侧板只展开一半就需要继续点选内容，等它到终点才响应，会把界面的时间强加给用户。

## 迁移前先弄清它解决什么

让已出现、可理解的操作入口及时可用，来自可见元素的下一步无需等待进场回调。反向则从当前视觉值承接。测试面板中途关闭、立即重开及切换内容。

## 适用边界

可取消的视觉过渡仍需和不可撤销业务操作分开建模。

## 试出两种做法的差别

在过渡中连续选择文稿页，在目标文稿上继续编辑；核对最终页码和内容。

- [`principle/map-wxad-making-fluid-interfaces-3/recommended`](examples/recommended/index.html)。在过渡中连续选择文稿页，在目标文稿上继续编辑；核对最终页码和内容。
- [`principle/map-wxad-making-fluid-interfaces-3/avoid`](examples/avoid/index.html)。成品设置为等待当前过渡完成，快速跳转会被忽略。
- [`principle/map-wxad-making-fluid-interfaces-3/comparison`](examples/comparison/index.html)。在过渡中连续选择文稿页，在目标文稿上继续编辑；核对最终页码和内容。 对照观察：成品设置为等待当前过渡完成，快速跳转会被忽略。

## 这次在页面上核对什么

过渡中尝试另一个有效操作，不能只证明原按钮能反向。

## 相关规则与源码

[用慢放定位状态衔接失败](#/knowledge/technique/map-wxad-interactive-design-in-ai-13) · [过渡允许即时反向输入](#/knowledge/technique/map-emil-great-animations-7) · [用快速往返动作评审 A/B](#/knowledge/principle/map-emil-train-your-judgement-9)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

[V3 操作录屏](../../../reports/quality-evolution/evidence/iteration-1-motion/map-wxad-making-fluid-interfaces-3--recommended.webm)

## 来源

- Aragakey. · 可打断，可反悔 · [原文位置](https://wxad.design/abc/making-fluid-interfaces#%E5%8F%AF%E6%89%93%E6%96%AD%EF%BC%8C%E5%8F%AF%E5%8F%8D%E6%82%94)

[原始记录与字段证据](references/sources.json)

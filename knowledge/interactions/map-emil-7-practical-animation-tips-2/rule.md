# 按下即时响应，业务结果另行反馈

提交表单的按钮需要马上回应按下，但数据保存还得等结果回来。如果按压时就变成成功样式，失败时很难解释。

## 把交互拆成可判断的状态

将按压、待结果、成功和失败分别渲染。按压处理输入阶段。业务反馈来自真实操作返回。重新尝试不能复用上次成功状态，键盘激活应走同一提交路径。

## 适用边界

图标或触区过小，明显缩放会削弱阅读或目标稳定性。

## 试出两种做法的差别

按下导入按钮，取消选择或提交真实 JSON，核对实际解析结果。

- [`interaction/map-emil-7-practical-animation-tips-2/recommended`](examples/recommended/index.html)。按下导入按钮，取消选择或提交真实 JSON，核对实际解析结果。
- [`interaction/map-emil-7-practical-animation-tips-2/avoid`](examples/avoid/index.html)。仅打开选择器就提前宣告导入成功。
- [`interaction/map-emil-7-practical-animation-tips-2/comparison`](examples/comparison/index.html)。按下导入按钮，取消选择或提交真实 JSON，核对实际解析结果。 对照观察：仅打开选择器就提前宣告导入成功。

## 这次在页面上核对什么

为业务失败提供反馈路径，不能把本地投票开关等同真实提交。

## 相关规则与源码

[区分按下预反馈和真实选中](#/knowledge/interaction/map-wxad-functional-motion-5) · [投票粒子与计数要有因果关系](#/knowledge/interaction/map-wxad-likes-3)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

[V3 操作录屏](../../../reports/quality-evolution/evidence/iteration-1-motion/map-emil-7-practical-animation-tips-2--recommended.webm)

## 来源

- Emil Kowalski · 1. Scale your buttons · [原文位置](https://emilkowal.ski/ui/7-practical-animation-tips#1.-scale-your-buttons)

[原始记录与字段证据](references/sources.json)

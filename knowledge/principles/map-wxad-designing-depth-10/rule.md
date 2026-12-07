# 并列元素错落但保持整体

三项指标更新后都要出现。一起弹出会挤成一片，一条播完再播下一条，又会让首尾像两次操作。

## 迁移前先弄清它解决什么

把几项数字放在同一状态变化下，让内部起点略有错开，给整组设置明确结束窗口。观察开头及最后一项出现的时差，第二次输入应覆盖旧顺序。

## 适用边界

错峰太长会延迟最后一项可见，过大的差异会打散组关系。

## 试出两种做法的差别

拖动装订顺序把手，比较各封面之间的纵向错落及重排后的实际顺序。

- [`principle/map-wxad-designing-depth-10/recommended`](examples/recommended/index.html)。拖动装订顺序把手，比较各封面之间的纵向错落及重排后的实际顺序。
- [`principle/map-wxad-designing-depth-10/avoid`](examples/avoid/index.html)。将封面错开的距离拉大，破坏整组的共同阅读轴。
- [`principle/map-wxad-designing-depth-10/comparison`](examples/comparison/index.html)。拖动装订顺序把手，比较各封面之间的纵向错落及重排后的实际顺序。 对照观察：将封面错开的距离拉大，破坏整组的共同阅读轴。

## 这次在页面上核对什么

比较同组元素结束时间跨度，避免把错落做成串行等待。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [map-wxad-designing-depth-10](../../shared/fieldnotes/map-wxad-designing-depth-10.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-wxad-designing-depth-10/results.json)

## 来源

- Aragakey. · 第 3 种层级：错落动画 · [原文位置](https://wxad.design/abc/designing-depth#%E7%AC%AC-3-%E7%A7%8D%E5%B1%82%E7%BA%A7%EF%BC%9A%E9%94%99%E8%90%BD%E5%8A%A8%E7%94%BB)

[原始记录与字段证据](references/sources.json)

# 添加与退出使用不同透明度时机

新标签刚出现就发亮，旧标签还没淡出，旁边的标签已经滑进了它的位置，眼睛会失去要跟的对象。

## 迁移前先弄清它解决什么

分开处理布局和透明度。进入时先留位置再显现，退出时先淡出再回收尺寸。做快速增删时核对旧退出回调是否会删除刚恢复的项。

## 适用边界

大量行逐项停顿会打断扫读，批量更新可直接落位。

## 试出两种做法的差别

从本地添加一份真实稿件，再用附件清单的移除键删除，观察进出场与占位变化。

- [`principle/map-wxad-functional-motion-6/recommended`](examples/recommended/index.html)。从本地添加一份真实稿件，再用附件清单的移除键删除，观察进出场与占位变化。
- [`principle/map-wxad-functional-motion-6/avoid`](examples/avoid/index.html)。关闭成品清单的过渡，移除时直接跳到下一项。
- [`principle/map-wxad-functional-motion-6/comparison`](examples/comparison/index.html)。从本地添加一份真实稿件，再用附件清单的移除键删除，观察进出场与占位变化。 对照观察：关闭成品清单的过渡，移除时直接跳到下一项。

## 这次在页面上核对什么

指出退出透明度与布局占位的先后，并检查连续增删。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-wxad-functional-motion-6/results.json)

## 来源

- Aragakey. · 添加和删除的细节：Alert / Tag · [原文位置](https://wxad.design/abc/functional-motion#%E6%B7%BB%E5%8A%A0%E5%92%8C%E5%88%A0%E9%99%A4%E7%9A%84%E7%BB%86%E8%8A%82%EF%BC%9Aalert-%2F-tag)

[原始记录与字段证据](references/sources.json)

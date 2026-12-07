# 用不同响应速度表现拖尾

拖尾的两个端点如果都跟鼠标等速移动，整条尾巴像一块平移的胶条。

## 迁移前先弄清它解决什么

把输入坐标和跟随坐标分开，让前端紧贴目标、尾端落后。离开或切换输入设备时收尾，减少动态时将装饰位置归于当前实际对象。

## 适用边界

延迟端过慢会使轨迹显得黏滞，访问状态仍需直接。

## 打开对应实例

快速折返比较光标与拖尾，再停笔并重新启用。

- [`principle/map-wxad-trail-3/recommended`](examples/recommended/index.html)。快速折返比较光标与拖尾，再停笔并重新启用。
- [`principle/map-wxad-trail-3/avoid`](examples/avoid/index.html)。减少跟随节点并让它们贴近输入，拖尾几乎消失。
- [`principle/map-wxad-trail-3/comparison`](examples/comparison/index.html)。快速折返比较光标与拖尾，再停笔并重新启用。 对照观察：减少跟随节点并让它们贴近输入，拖尾几乎消失。

## 把验收条件带回业务

检查跟手点和拖尾端的不同响应与离开回收。

## 相关规则与源码

[装饰性指针反馈可以用弹簧插值](#/knowledge/principle/map-emil-good-vs-great-animations-5)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [usePointerTarget](../../shared/quality-motion/usePointerTarget.jsx)

[V3 操作录屏](../../../reports/quality-evolution/evidence/iteration-1-motion/map-wxad-trail-3--recommended.webm)

## 来源

- Aragakey. · 不是 2 个元素，而是同个元素的 2 个端点 · [原文位置](https://wxad.design/abc/trail#%E4%B8%8D%E6%98%AF-2-%E4%B8%AA%E5%85%83%E7%B4%A0%EF%BC%8C%E8%80%8C%E6%98%AF%E5%90%8C%E4%B8%AA%E5%85%83%E7%B4%A0%E7%9A%84-2-%E4%B8%AA%E7%AB%AF%E7%82%B9)

[原始记录与字段证据](references/sources.json)

# 紧凑工作台中的可操作卡片

工作台每一张卡都能操作，窗口一窄，归档按钮缩成一小块，又离标题很远。

## 把规则落到组件

保持标题和关键动作在同一任务分组。空间下降时先压次要信息，再让操作换行。不要把语义退化成难定位的图标。归档后确定焦点去哪，列表重排也要可追踪。

## 适用边界

同组卡片用途一致，具有清晰主入口。跨行或异高时先对照静态反馈，出组后清除背景。

## 打开对应实例

进入工单详情，再单独收藏，检查两个动作是否互相干扰。

- [`recipe/compact-action-card/recommended`](examples/recommended/index.html)。进入工单详情，再单独收藏，检查两个动作是否互相干扰。
- [`recipe/compact-action-card/avoid`](examples/avoid/index.html)。收藏也会打开或收起详情。
- [`recipe/compact-action-card/comparison`](examples/comparison/index.html)。进入工单详情，再单独收藏，检查两个动作是否互相干扰。 对照观察：收藏也会打开或收起详情。

## 把验收条件带回业务

可操作卡片要能键盘归档且保留上下文，宽度配方单独处理排版边界。

## 相关规则与源码

[操作的视觉层级](#/knowledge/principle/action-hierarchy) · [HoverFill 悬浮填充](#/knowledge/interaction/hover-fill)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DesignDecisions](../../shared/quality-scenarios/DesignDecisions.jsx)

## 来源

- Adam Wathan & Steve Schoger · 1. Use color and weight to create hierarchy instead of size · [原文位置](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)
- Adam Wathan & Steve Schoger · 7. Not every button needs a background color · [原文位置](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)
- Aragakey. · 悬浮填充 HoverFill · [原文位置](https://wxad.design/abc/springen#%E6%82%AC%E6%B5%AE%E5%A1%AB%E5%85%85-hoverfill)
- Aragakey. · 共享背景 · [原文位置](https://wxad.design/abc/springen#%E5%85%B1%E4%BA%AB%E8%83%8C%E6%99%AF)
- Aragakey. · 作为轻量卡片 · [原文位置](https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E5%8D%A1%E7%89%87)
- Aragakey. · 作为轻量输入框 · [原文位置](https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E8%BE%93%E5%85%A5%E6%A1%86)
- Aragakey. · 标签页 Tabs · [原文位置](https://wxad.design/abc/springen#%E6%A0%87%E7%AD%BE%E9%A1%B5-tabs)

[原始记录与字段证据](references/sources.json)

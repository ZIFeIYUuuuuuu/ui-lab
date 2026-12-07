# 承载筛选子流程的抽屉

筛选器放进抽屉后，用户先试选几个条件又取消，结果页却已经变了。

## 把规则落到组件

分开正在编辑的草稿条件和已应用条件。应用时一次提交，取消时丢弃草稿，关闭回到原列表。需要即时筛选的界面应把即刻生效写在交互模型里。

## 适用边界

将桌面悬浮尺寸和移动端滚动仲裁分别验证。关闭前处理未提交状态。

## 试出两种做法的差别

打开侧栏改变筛选条件，取消后核对原列表，重新打开并应用。

- [`recipe/filter-drawer/recommended`](examples/recommended/index.html)。打开侧栏改变筛选条件，取消后核对原列表，重新打开并应用。
- [`recipe/filter-drawer/avoid`](examples/avoid/index.html)。编辑草稿立即污染外部列表。
- [`recipe/filter-drawer/comparison`](examples/comparison/index.html)。打开侧栏改变筛选条件，取消后核对原列表，重新打开并应用。 对照观察：编辑草稿立即污染外部列表。

## 这次在页面上核对什么

筛选草稿、应用和取消要产生可核验结果，关闭后回原列表。

## 相关规则与源码

[动效服务任务](#/knowledge/principle/functional-motion) · [悬浮抽屉](#/knowledge/pattern/floating-drawer) · [抽屉滚动与拖拽仲裁](#/knowledge/interaction/drawer-dismiss) · [用 Dialog Primitive 管理焦点](#/knowledge/technique/dialog-primitive-focus) · [拖拽时直接更新抽屉 transform](#/knowledge/technique/direct-drawer-transform) · [为抽屉手势定义分支和停点](#/knowledge/pattern/map-wxad-drawer-6) · [拖拽高频更新走小范围渲染](#/knowledge/technique/map-emil-building-a-drawer-component-4) · [抽屉停点提供稳定的层级位置](#/knowledge/pattern/map-emil-building-a-drawer-component-10)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/recipe--filter-drawer/results.json)

## 来源

- Aragakey. · 价值一：服务功能 · [原文位置](https://wxad.design/abc/functional-motion#%E4%BB%B7%E5%80%BC%E4%B8%80%EF%BC%9A%E6%9C%8D%E5%8A%A1%E5%8A%9F%E8%83%BD)
- Aragakey. · 桌面端 Drawer · [原文位置](https://wxad.design/abc/drawer#%E6%A1%8C%E9%9D%A2%E7%AB%AF-drawer)
- Emil Kowalski · Scrolling · [原文位置](https://emilkowal.ski/ui/building-a-drawer-component#scrolling)
- Emil Kowalski · Snap points · [原文位置](https://emilkowal.ski/ui/building-a-drawer-component#snap-points)
- Emil Kowalski · Background animation · [原文位置](https://emilkowal.ski/ui/building-a-drawer-component#background-animation)
- Emil Kowalski · Drag gesture · [原文位置](https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture)
- Emil Kowalski · Inputs · [原文位置](https://emilkowal.ski/ui/building-a-drawer-component#inputs)
- Aragakey. · 滑动交互 · [原文位置](https://wxad.design/abc/drawer#%E6%BB%91%E5%8A%A8%E4%BA%A4%E4%BA%92)
- Aragakey. · 连接 · [原文位置](https://wxad.design/abc/drawer#%E8%BF%9E%E6%8E%A5)
- Emil Kowalski · Anatomy · [原文位置](https://emilkowal.ski/ui/building-a-drawer-component#anatomy)

[原始记录与字段证据](references/sources.json)

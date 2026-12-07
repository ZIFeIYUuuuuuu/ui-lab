# 拖动一个把手，为什么整张工单也在忙？

打开装订工单，抓住“横拖把手”，往右拉一小段再松开。工单里的 156 个名字一起向右移动。每一行的文字都没变，可这 156 行要不要跟着重新渲染？单看画面，很难回答。

## 松手以后数两件事

示例在按下时记住列表已经提交了几次，移动时数拖动回调，松手时才把两项结果写到屏幕上。已有的一次桌面操作记录里，两边各收到 8 次拖动更新，推荐一侧长列表追加提交 0 次，另一侧追加了 8 次。这里一整次列表提交只算一次，156 行不会被记成 156 次。[桌面实操记录](../../../reports/component-interactions/desktop-journeys.json)

两边都用 react-draggable 搬动外壳。把位置交给父组件管理很方便，尤其当旁边的标尺也需要坐标时。但眼前这份名单只依赖知识目录，往右挪 20 像素并不会改变目录顺序。反例每次移动都让父组件更新，名单也得跟着走一遍。推荐版用引用记下回调次数，把名单包在 memo 里；拖动期间只搬动装着纸张的那块板。

再给这个结论加个条件。假如拖动的是排期边界，名单要实时筛出边界以内的稿件，更新内容就有意义了。这时该量的是新名单赶不赶得上手指。当前计数只回答列表做了几次工作，无法据此给整页报一个帧率。

## 动手比较

[`technique/map-emil-building-a-drawer-component-4/recommended`](examples/recommended/index.html) · [`technique/map-emil-building-a-drawer-component-4/avoid`](examples/avoid/index.html) · [`technique/map-emil-building-a-drawer-component-4/comparison`](examples/comparison/index.html)

## 相关规则与源码

[抽屉滚动与拖拽仲裁](#/knowledge/interaction/drawer-dismiss) · [拖拽时直接更新抽屉 transform](#/knowledge/technique/direct-drawer-transform) · [为抽屉手势定义分支和停点](#/knowledge/pattern/map-wxad-drawer-6) · [抽屉停点提供稳定的层级位置](#/knowledge/pattern/map-emil-building-a-drawer-component-10) · [承载筛选子流程的抽屉](#/knowledge/recipe/filter-drawer)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Emil Kowalski · Drag gesture · [原文位置](https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture)

[原始记录与字段证据](references/sources.json)

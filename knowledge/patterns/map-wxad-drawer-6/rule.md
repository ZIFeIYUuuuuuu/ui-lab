# 为抽屉手势定义分支和停点

用户在长表单里往下找字段，手指的一次移动既可能是在滚正文，也可能是在试图收起抽屉。

## 模式如何工作

先决定本次手势的归属，再更新位置。内容能沿手势方向继续滚动时保留原生滚动。从把手开始或在允许交接的边界才拖面板。释放根据位置与速度选点，取消后恢复上个有效位置。

## 适用边界

多个停点增加状态和手势冲突，移动端软键盘还会改变可视高度。

## 在样例中找这条线索

打开工单，拖动面板或点击把手切换预览、复核、全文三个高度，观察当前停点。

- [`pattern/map-wxad-drawer-6/recommended`](examples/recommended/index.html)。打开工单，拖动面板或点击把手切换预览、复核、全文三个高度，观察当前停点。
- [`pattern/map-wxad-drawer-6/avoid`](examples/avoid/index.html)。省略中间停点，复核与全文被迫共用同一高度。
- [`pattern/map-wxad-drawer-6/comparison`](examples/comparison/index.html)。打开工单，拖动面板或点击把手切换预览、复核、全文三个高度，观察当前停点。 对照观察：省略中间停点，复核与全文被迫共用同一高度。

## 迁移后的复验

与停点模式共用拖拽原语，独立覆盖正文滚动、反向和取消分支。

## 相关规则与源码

[抽屉滚动与拖拽仲裁](#/knowledge/interaction/drawer-dismiss) · [拖拽时直接更新抽屉 transform](#/knowledge/technique/direct-drawer-transform) · [拖拽高频更新走小范围渲染](#/knowledge/technique/map-emil-building-a-drawer-component-4) · [抽屉停点提供稳定的层级位置](#/knowledge/pattern/map-emil-building-a-drawer-component-10) · [承载筛选子流程的抽屉](#/knowledge/recipe/filter-drawer)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DrawerExperiments](../../shared/quality-motion/DrawerExperiments.jsx)

## 来源

- Aragakey. · 滑动交互 · [原文位置](https://wxad.design/abc/drawer#%E6%BB%91%E5%8A%A8%E4%BA%A4%E4%BA%92)

[原始记录与字段证据](references/sources.json)

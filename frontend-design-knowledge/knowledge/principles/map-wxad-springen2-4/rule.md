# 用边界显明折叠面板的展开

示例让展开行获得自己的轮廓和上下间距，突出它已脱离紧密的折叠列表。

## 适用情境与理由

低密度内容面板需要快速辨别当前打开项时

在同一状态下改变容器边界和留白，正文可按可读节奏入场。

## 实现与取舍

**MUST**　在同一状态下改变容器边界和留白，正文可按可读节奏入场。

**SHOULD**　容器边界和留白随展开状态同步变化。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

高密度后台每次展开都大幅推开浏览位置。 正文出现后仍与相邻区块共用相同边界。

放大间距有助理解组关系，也会导致下方内容位移。

## 操作与参数

本地工程示例：展开折叠面板。容器边界和留白随展开状态同步变化。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-springen2-4/recommended](examples/recommended/index.html)　容器边界和留白随展开状态同步变化。
- [principle/map-wxad-springen2-4/avoid](examples/avoid/index.html)　正文出现后仍与相邻区块共用相同边界。
- [principle/map-wxad-springen2-4/comparison](examples/comparison/index.html)　展开折叠面板

## 复验

1. 打开推荐案例，展开折叠面板。
2. 在反例上重复相同操作，检查是否出现以下现象：正文出现后仍与相邻区块共用相同边界。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-springen2-4/results.json)

## 来源与定位

- Aragakey. · 折叠面板 Collapse · https://wxad.design/abc/springen2#%E6%8A%98%E5%8F%A0%E9%9D%A2%E6%9D%BF-collapse

[原始记录与字段证据](references/sources.json)

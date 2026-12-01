# 并列元素错落但保持整体

并列对象用细微的启动时间、行程或阻尼差获得动态感，同时仍被视作一组。

## 适用情境与理由

共同入场的列表、工具组或低频引导内容

先定外壳反馈时间，再给内容设置有上限的 stagger，保持语义顺序。

## 实现与取舍

**MUST**　先定外壳反馈时间，再给内容设置有上限的 stagger，保持语义顺序。

**SHOULD**　每列共享一个运动面，三个列组以很小的时间差进入。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

初次打开快捷工具时每项延迟 150 毫秒，导致后面的主命令迟到。 拆成各自延迟的数值，最后一项明显落后于同组其他项。

错峰太长会延迟最后一项可见，过大的差异会打散组关系。

## 操作与参数

本地工程示例：切换两组数据。每列共享一个运动面，三个列组以很小的时间差进入。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-designing-depth-10/recommended](examples/recommended/index.html)　每列共享一个运动面，三个列组以很小的时间差进入。
- [principle/map-wxad-designing-depth-10/avoid](examples/avoid/index.html)　拆成各自延迟的数值，最后一项明显落后于同组其他项。
- [principle/map-wxad-designing-depth-10/comparison](examples/comparison/index.html)　切换两组数据

## 复验

1. 打开推荐案例，切换两组数据。
2. 在反例上重复相同操作，检查是否出现以下现象：拆成各自延迟的数值，最后一项明显落后于同组其他项。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-designing-depth-10/results.json)

## 来源与定位

- Aragakey. · 第 3 种层级：错落动画 · https://wxad.design/abc/designing-depth#%E7%AC%AC-3-%E7%A7%8D%E5%B1%82%E7%BA%A7%EF%BC%9A%E9%94%99%E8%90%BD%E5%8A%A8%E7%94%BB

[原始记录与字段证据](references/sources.json)

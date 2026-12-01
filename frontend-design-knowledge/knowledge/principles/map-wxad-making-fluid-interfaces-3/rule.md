# 过渡中保持继续操作的能力

互动式过渡进行时用户仍可取消和返回，应用应延续当前状态。

## 适用情境与理由

可快速关开、来回切换或反复抓取的界面

从当前视觉值重定向，处理打开一半关闭和紧接着重开的序列。

## 实现与取舍

**MUST**　从当前视觉值重定向，处理打开一半关闭和紧接着重开的序列。

**SHOULD**　CSS 从当前计算位置重新定向，可慢放并比较进入与在场移动。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

点击打开后禁用关闭按钮，直到完整播放入场。 每次切换用新节点从端点重播，反向时出现位置跳跃。

可取消的视觉过渡仍需和不可撤销业务操作分开建模。

## 操作与参数

本地工程示例：在途中反向切换。CSS 从当前计算位置重新定向，可慢放并比较进入与在场移动。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 慢放　初始未选

## 可运行实例

- [principle/map-wxad-making-fluid-interfaces-3/recommended](examples/recommended/index.html)　CSS 从当前计算位置重新定向，可慢放并比较进入与在场移动。
- [principle/map-wxad-making-fluid-interfaces-3/avoid](examples/avoid/index.html)　每次切换用新节点从端点重播，反向时出现位置跳跃。
- [principle/map-wxad-making-fluid-interfaces-3/comparison](examples/comparison/index.html)　在途中反向切换

## 复验

1. 打开推荐案例，在途中反向切换。
2. 在反例上重复相同操作，检查是否出现以下现象：每次切换用新节点从端点重播，反向时出现位置跳跃。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-making-fluid-interfaces-3/results.json)

## 来源与定位

- Aragakey. · 可打断，可反悔 · https://wxad.design/abc/making-fluid-interfaces#%E5%8F%AF%E6%89%93%E6%96%AD%EF%BC%8C%E5%8F%AF%E5%8F%8D%E6%82%94

[原始记录与字段证据](references/sources.json)

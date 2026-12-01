# 相邻工具共享提示层和短宽限

示例保留离开后的短窗口，移入相邻按钮时沿用浮层和位置反馈。

## 适用情境与理由

紧邻且语义一致的工具提示组

示例保留离开后的短窗口，移入相邻按钮时沿用浮层和位置反馈。

## 实现与取舍

**MUST**　首次进入允许意图延迟，组内切换更新锚点和可访问描述，退出或 Escape 清理。

**SHOULD**　同组共用一个提示外壳，首次进入延迟，跨相邻目标保留短宽限，Escape 关闭。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

在屏幕两端不相关的工具之间强制共享一个飞行提示。 每次进入都重新等待，移开后立即卸载外壳。

已有内容如果切换太慢，可能让描述与触发器错配。

## 操作与参数

本地工程示例：切换相邻工具。同组共用一个提示外壳，首次进入延迟，跨相邻目标保留短宽限，Escape 关闭。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [pattern/map-wxad-springen-16/recommended](examples/recommended/index.html)　同组共用一个提示外壳，首次进入延迟，跨相邻目标保留短宽限，Escape 关闭。
- [pattern/map-wxad-springen-16/avoid](examples/avoid/index.html)　每次进入都重新等待，移开后立即卸载外壳。
- [pattern/map-wxad-springen-16/comparison](examples/comparison/index.html)　切换相邻工具

## 复验

1. 打开推荐案例，切换相邻工具。
2. 在反例上重复相同操作，检查是否出现以下现象：每次进入都重新等待，移开后立即卸载外壳。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--map-wxad-springen-16/results.json)

## 来源与定位

- Aragakey. · 工具提示 Tooltip · https://wxad.design/abc/springen#%E5%B7%A5%E5%85%B7%E6%8F%90%E7%A4%BA-tooltip

[原始记录与字段证据](references/sources.json)

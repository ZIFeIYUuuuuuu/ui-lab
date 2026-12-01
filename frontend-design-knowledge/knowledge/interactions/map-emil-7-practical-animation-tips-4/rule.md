# 相邻工具提示首次延迟、后续立即

作者建议首个 tooltip 延迟防误触，之后在已经开启的组内即时显示。

## 适用情境与理由

密集工具栏的连续浏览

作者建议首个 tooltip 延迟防误触，之后在已经开启的组内即时显示。

## 实现与取舍

**MUST**　为组保留状态和短宽限，键盘焦点能触发提示并用 Escape 关闭。

**SHOULD**　同组共用一个提示外壳，首次进入延迟，跨相邻目标保留短宽限，Escape 关闭。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

每个提示都重复完整入场，用户连续横扫看不到任何描述。 每次进入都重新等待，移开后立即卸载外壳。

把宽限跨组共用会出现不相关内容；触屏不能只靠悬停。

## 操作与参数

本地工程示例：切换相邻工具。同组共用一个提示外壳，首次进入延迟，跨相邻目标保留短宽限，Escape 关闭。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [interaction/map-emil-7-practical-animation-tips-4/recommended](examples/recommended/index.html)　同组共用一个提示外壳，首次进入延迟，跨相邻目标保留短宽限，Escape 关闭。
- [interaction/map-emil-7-practical-animation-tips-4/avoid](examples/avoid/index.html)　每次进入都重新等待，移开后立即卸载外壳。
- [interaction/map-emil-7-practical-animation-tips-4/comparison](examples/comparison/index.html)　切换相邻工具

## 复验

1. 打开推荐案例，切换相邻工具。
2. 在反例上重复相同操作，检查是否出现以下现象：每次进入都重新等待，移开后立即卸载外壳。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/interaction--map-emil-7-practical-animation-tips-4/results.json)

## 来源与定位

- Emil Kowalski · 3. Don’t delay subsequent tooltips · https://emilkowal.ski/ui/7-practical-animation-tips#3.-don%E2%80%99t-delay-subsequent-tooltips

[原始记录与字段证据](references/sources.json)

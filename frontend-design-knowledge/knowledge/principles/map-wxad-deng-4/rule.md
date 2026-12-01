# 用真实产出判断界面工作匹配

作者以团队经验说明，通用能力和适合细做 UI 的工作方式是不同判断。

## 适用情境与理由

团队分配需要长期打磨的界面任务时

用包含边界状态、复验和反馈迭代的小项目观察真实协作。

## 实现与取舍

**MUST**　用包含边界状态、复验和反馈迭代的小项目观察真实协作。

**SHOULD**　修改真实标题并切换到窄画布，提交时同时保留产出与复验说明。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

把某次框架知识问答成绩当作动效和视觉设计能力的替代。 只记录自评，查看结论时没有可用来复核的界面产出。

判断依赖实际任务和环境，单个练习能提供的证据有限。

## 操作与参数

本地工程示例：交付一份可检验的界面改稿。修改真实标题并切换到窄画布，提交时同时保留产出与复验说明。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 作品标题　初值 工作室五月选集
- 窄画布　初始未选
- 窄画布复验记录　初始为空

## 可运行实例

- [principle/map-wxad-deng-4/recommended](examples/recommended/index.html)　修改真实标题并切换到窄画布，提交时同时保留产出与复验说明。
- [principle/map-wxad-deng-4/avoid](examples/avoid/index.html)　只记录自评，查看结论时没有可用来复核的界面产出。
- [principle/map-wxad-deng-4/comparison](examples/comparison/index.html)　交付一份可检验的界面改稿

## 复验

1. 打开推荐案例，交付一份可检验的界面改稿。
2. 在反例上重复相同操作，检查是否出现以下现象：只记录自评，查看结论时没有可用来复核的界面产出。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-deng-4/results.json)

## 来源与定位

- Aragakey. · 适合很难，适合足矣 · https://wxad.design/abc/deng#%E9%80%82%E5%90%88%E5%BE%88%E9%9A%BE%EF%BC%8C%E9%80%82%E5%90%88%E8%B6%B3%E7%9F%A3

[原始记录与字段证据](references/sources.json)

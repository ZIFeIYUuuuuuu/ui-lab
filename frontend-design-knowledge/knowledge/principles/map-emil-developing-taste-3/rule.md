# 描述可复验的设计因果

作者建议把模糊的好坏判断拆解成可理解的模式与理由，并持续实践。

## 适用情境与理由

团队需要积累可迁移的评审标准

对比同任务的真实方案，写明不同对象、状态及用户代价。

## 实现与取舍

**MUST**　对比同任务的真实方案，写明不同对象、状态及用户代价。

**SHOULD**　在同一控件上往返操作，记录具体对象、差异和复验步骤。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

凭个人风格偏好否决更容易操作的方案。 只保留总体印象，难以按同一对象与动作重现判断。

评价会受经验和场景影响，需要实际反馈校正。

## 操作与参数

本地工程示例：记录一次实际对照观察。在同一控件上往返操作，记录具体对象、差异和复验步骤。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 对象、观察到的差异及复验步骤　初始为空

## 可运行实例

- [principle/map-emil-developing-taste-3/recommended](examples/recommended/index.html)　在同一控件上往返操作，记录具体对象、差异和复验步骤。
- [principle/map-emil-developing-taste-3/avoid](examples/avoid/index.html)　只保留总体印象，难以按同一对象与动作重现判断。
- [principle/map-emil-developing-taste-3/comparison](examples/comparison/index.html)　记录一次实际对照观察

## 复验

1. 打开推荐案例，记录一次实际对照观察。
2. 在反例上重复相同操作，检查是否出现以下现象：只保留总体印象，难以按同一对象与动作重现判断。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-emil-developing-taste-3/results.json)

## 来源与定位

- Emil Kowalski · Think about why you like something · https://emilkowal.ski/ui/developing-taste#think-about-why-you-like-something

[原始记录与字段证据](references/sources.json)

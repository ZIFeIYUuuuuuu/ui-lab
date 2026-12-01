# 用画面指向建立对话所指

案例用 AI 指针将对话和页面上的项目位置关联，模拟面对面讨论时指向对象。

## 适用情境与理由

协作讨论围绕同一个共享画布时

附上对象标注和可读描述，跟随页面换位并在上下文消失时隐藏。

## 实现与取舍

**MUST**　附上对象标注和可读描述，跟随页面换位并在上下文消失时隐藏。

**SHOULD**　按稳定对象 ID 保存选中项，重排后批注和修改仍跟随原对象。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

用动画指针代替明确的名称和可点击的对象定位。 把数组位置当引用，重排后同一个下标命中另一对象。

装饰指针可能干扰用户交互，且仅靠空间位置难以服务读屏。

## 操作与参数

本地工程示例：选择对象，再改变排列。按稳定对象 ID 保存选中项，重排后批注和修改仍跟随原对象。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 对象批注　初始为空

## 可运行实例

- [principle/map-wxad-small-p-3/recommended](examples/recommended/index.html)　按稳定对象 ID 保存选中项，重排后批注和修改仍跟随原对象。
- [principle/map-wxad-small-p-3/avoid](examples/avoid/index.html)　把数组位置当引用，重排后同一个下标命中另一对象。
- [principle/map-wxad-small-p-3/comparison](examples/comparison/index.html)　选择对象，再改变排列

## 复验

1. 打开推荐案例，选择对象，再改变排列。
2. 在反例上重复相同操作，检查是否出现以下现象：把数组位置当引用，重排后同一个下标命中另一对象。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-small-p-3/results.json)

## 来源与定位

- Aragakey. · 给 AI 一个指针：小 p 是一位组员 · https://wxad.design/abc/small-p#%E7%BB%99-ai-%E4%B8%80%E4%B8%AA%E6%8C%87%E9%92%88%EF%BC%9A%E5%B0%8F-p-%E6%98%AF%E4%B8%80%E4%BD%8D%E7%BB%84%E5%91%98

[原始记录与字段证据](references/sources.json)

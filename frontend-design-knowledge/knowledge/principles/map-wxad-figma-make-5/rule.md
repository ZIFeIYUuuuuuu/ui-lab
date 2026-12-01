# 把界面修改绑定到选中的对象

案例展示先选择特定元素，再调整样式或把目标交给 AI 的做法。

## 适用情境与理由

需要局部迭代的原型时

同时传递目标节点和触发状态，保留与同类元素的构成一致性。

## 实现与取舍

**MUST**　同时传递目标节点和触发状态，保留与同类元素的构成一致性。

**SHOULD**　以对象 ID 为样式键，修改只作用于选中对象。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

按钮只在截图的默认态改色，focus 与禁用仍使用旧逻辑。 共享全局颜色，修改一个对象时同类型对象全部变色。

局部编辑容易忽略同一变体在其他状态的共用样式。

## 操作与参数

本地工程示例：选中一个对象后调整强调色。以对象 ID 为样式键，修改只作用于选中对象。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 为 封面 选色　中性 / 陶土 / 松绿

## 可运行实例

- [principle/map-wxad-figma-make-5/recommended](examples/recommended/index.html)　以对象 ID 为样式键，修改只作用于选中对象。
- [principle/map-wxad-figma-make-5/avoid](examples/avoid/index.html)　共享全局颜色，修改一个对象时同类型对象全部变色。
- [principle/map-wxad-figma-make-5/comparison](examples/comparison/index.html)　选中一个对象后调整强调色

## 复验

1. 打开推荐案例，选中一个对象后调整强调色。
2. 在反例上重复相同操作，检查是否出现以下现象：共享全局颜色，修改一个对象时同类型对象全部变色。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-figma-make-5/results.json)

## 来源与定位

- Aragakey. · 快速选择元素修改 · https://wxad.design/abc/figma-make#%E5%BF%AB%E9%80%9F%E9%80%89%E6%8B%A9%E5%85%83%E7%B4%A0%E4%BF%AE%E6%94%B9

[原始记录与字段证据](references/sources.json)

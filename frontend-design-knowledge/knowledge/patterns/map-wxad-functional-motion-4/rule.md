# 值重叠时合并范围提示

当双滑块的两个提示挤到一起时，用一个提示呈现完整区间，空间足够再分开。

## 适用情境与理由

两个值共同定义一个范围且需要同时阅读时

当双滑块的两个提示挤到一起时，用一个提示呈现完整区间，空间足够再分开。

## 实现与取舍

**MUST**　比较视觉气泡占位并设置进入、退出阈值差；保持两个输入的独立可访问值。

**SHOULD**　根据两个文字框的实际宽度和输入轨道宽度判断碰撞，合并后两个输入仍可分别调节。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

对两个无关数值复用一个提示，使用户误认它们组成区间。 无论距离多近都分别绘制数值。

视觉合并需要防抖，区间单位和次序仍需明确。

## 操作与参数

本地工程示例：移动范围端点。根据两个文字框的实际宽度和输入轨道宽度判断碰撞，合并后两个输入仍可分别调节。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 最低　0–100，步长 1，初值 38
- 最高　0–100，步长 1，初值 65

## 可运行实例

- [pattern/map-wxad-functional-motion-4/recommended](examples/recommended/index.html)　根据两个文字框的实际宽度和输入轨道宽度判断碰撞，合并后两个输入仍可分别调节。
- [pattern/map-wxad-functional-motion-4/avoid](examples/avoid/index.html)　无论距离多近都分别绘制数值。
- [pattern/map-wxad-functional-motion-4/comparison](examples/comparison/index.html)　移动范围端点

## 复验

1. 打开推荐案例，移动范围端点。
2. 在反例上重复相同操作，检查是否出现以下现象：无论距离多近都分别绘制数值。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--map-wxad-functional-motion-4/results.json)

## 来源与定位

- Aragakey. · 状态合并：Slider · https://wxad.design/abc/functional-motion#%E7%8A%B6%E6%80%81%E5%90%88%E5%B9%B6%EF%BC%9Aslider

[原始记录与字段证据](references/sources.json)

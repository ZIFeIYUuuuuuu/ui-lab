# 随字体度量更新弧形排字

比例字形需要不同间距，正文示例让父元素统一监听布局尺寸变化。

## 适用情境与理由

环形标题使用可变语言或可后加载字体时

比例字形需要不同间距，正文示例让父元素统一监听布局尺寸变化。

## 实现与取舍

**MUST**　收集实际字宽并按弧长分布，合并 resize 通知，同步保留线性可读文本。

**SHOULD**　SVG 沿路径使用当前字体的真实字宽排版，路径随视口缩放。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

按英文等宽字符均分旋转角度，换用比例字或中文后相邻字重叠。 按字符数均分角度，窄字与宽字占用相同空间。

逐字定位增加维护成本，缩放后还需检查间距和语义。

## 操作与参数

本地工程示例：替换环形标题。SVG 沿路径使用当前字体的真实字宽排版，路径随视口缩放。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 环形标题　初值 W i · 环形文字 · III

## 可运行实例

- [technique/map-wxad-circular-text-3/recommended](examples/recommended/index.html)　SVG 沿路径使用当前字体的真实字宽排版，路径随视口缩放。
- [technique/map-wxad-circular-text-3/avoid](examples/avoid/index.html)　按字符数均分角度，窄字与宽字占用相同空间。
- [technique/map-wxad-circular-text-3/comparison](examples/comparison/index.html)　替换环形标题

## 复验

1. 打开推荐案例，替换环形标题。
2. 在反例上重复相同操作，检查是否出现以下现象：按字符数均分角度，窄字与宽字占用相同空间。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/technique--map-wxad-circular-text-3/results.json)

## 来源与定位

- Aragakey. · 最终实现 · https://wxad.design/abc/circular-text#%E6%9C%80%E7%BB%88%E5%AE%9E%E7%8E%B0

[原始记录与字段证据](references/sources.json)

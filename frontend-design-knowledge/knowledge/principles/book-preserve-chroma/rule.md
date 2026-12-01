# 调明度时同时观察色彩强度

HSL 两端显色弱，可适度补偿饱和度或小幅旋转色相，并用实际样本比较。

## 适用情境与理由

主色深浅层和品牌状态

相同 HSL 数字不保证同样的视觉感受。

## 实现与取舍

**MUST**　HSL 两端显色弱，可适度补偿饱和度或小幅旋转色相，并用实际样本比较。

**SHOULD**　越靠近明暗两端，越在有限范围内补偿饱和度；并排检查实际色样。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

仅改变 HSL 明度，始终使用同一饱和度。

不要让不同语义色因旋转混淆，检查色域与对比

## 操作与参数

本地工程示例：调节明度并比较补偿前后的色样。越靠近明暗两端，越在有限范围内补偿饱和度；并排检查实际色样。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 明度　8–92，步长 1，初值 82

## 可运行实例

- [principle/book-preserve-chroma/recommended](examples/recommended/index.html)　越靠近明暗两端，越在有限范围内补偿饱和度；并排检查实际色样。
- [principle/book-preserve-chroma/avoid](examples/avoid/index.html)　仅改变 HSL 明度，始终使用同一饱和度。
- [principle/book-preserve-chroma/comparison](examples/comparison/index.html)　调节明度并比较补偿前后的色样

## 复验

1. 打开推荐案例，调节明度并比较补偿前后的色样。
2. 在反例上重复相同操作，检查是否出现以下现象：仅改变 HSL 明度，始终使用同一饱和度。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-preserve-chroma/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 不要让亮度扼杀饱和度 · 印刷页 133 · local-book:refactoring-ui-book#page=147
- Adam Wathan & Steve Schoger · 不要让亮度扼杀饱和度 · 印刷页 136 · local-book:refactoring-ui-book#page=150

[原始记录与字段证据](references/sources.json)

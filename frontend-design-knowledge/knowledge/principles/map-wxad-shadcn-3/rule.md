# 源码所有权与交付速度有取舍

作者指出源码式组件便于深改和长期控制，成熟整库在工期紧时更快。

## 适用情境与理由

团队在封装库和拥有代码之间选型时

按可访问性原语、二开维护和项目样式能力选型，先验证一种真实业务组件。

## 实现与取舍

**MUST**　按可访问性原语、二开维护和项目样式能力选型，先验证一种真实业务组件。

**SHOULD**　保留原生 dialog 的焦点约束与 Escape 关闭，自行修改外观。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

没有维护能力却复制整个生态，依赖更新后无法跟进修复。 仅复制面板外观与按钮，自制浮层丢失模态行为。

自由度增加意味着升级、回归和质量需要自己承担。

## 操作与参数

本地工程示例：编辑原语外观后检查键盘行为。保留原生 dialog 的焦点约束与 Escape 关闭，自行修改外观。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 边角　0–30，步长 1，初值 8

## 可运行实例

- [principle/map-wxad-shadcn-3/recommended](examples/recommended/index.html)　保留原生 dialog 的焦点约束与 Escape 关闭，自行修改外观。
- [principle/map-wxad-shadcn-3/avoid](examples/avoid/index.html)　仅复制面板外观与按钮，自制浮层丢失模态行为。
- [principle/map-wxad-shadcn-3/comparison](examples/comparison/index.html)　编辑原语外观后检查键盘行为

## 复验

1. 打开推荐案例，编辑原语外观后检查键盘行为。
2. 在反例上重复相同操作，检查是否出现以下现象：仅复制面板外观与按钮，自制浮层丢失模态行为。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-shadcn-3/results.json)

## 来源与定位

- Aragakey. · 自由度和掌控感的建立 · https://wxad.design/abc/shadcn#%E8%87%AA%E7%94%B1%E5%BA%A6%E5%92%8C%E6%8E%8C%E6%8E%A7%E6%84%9F%E7%9A%84%E5%BB%BA%E7%AB%8B

[原始记录与字段证据](references/sources.json)

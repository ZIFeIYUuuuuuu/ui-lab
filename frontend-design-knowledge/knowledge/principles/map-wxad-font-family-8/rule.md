# 内容字体与宿主环境保持关联

作者选择系统字体，使业务 WebView 内容和原生标题及状态栏产生连续的视觉体验。

## 适用情境与理由

阅读或工具型内容嵌在原生容器中时

先从目标平台系统栈出发，检查中文、英语和数字混排，再为品牌页面单独定排版。

## 实现与取舍

**MUST**　先从目标平台系统栈出发，检查中文、英语和数字混排，再为品牌页面单独定排版。

**SHOULD**　正文继承宿主字族，在实际字号下比较中英文字和数字。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

为数据密集的 WebView 强制使用适合活动页的窄标题体。 正文强制使用另一套字体，与宿主的字体设置脱节。

平台一致会牺牲跨设备字宽完全一致，也有品牌表达取舍。

## 操作与参数

本地工程示例：切换宿主字体。正文继承宿主字族，在实际字号下比较中英文字和数字。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 宿主字体　system-ui / Georgia / monospace

## 可运行实例

- [principle/map-wxad-font-family-8/recommended](examples/recommended/index.html)　正文继承宿主字族，在实际字号下比较中英文字和数字。
- [principle/map-wxad-font-family-8/avoid](examples/avoid/index.html)　正文强制使用另一套字体，与宿主的字体设置脱节。
- [principle/map-wxad-font-family-8/comparison](examples/comparison/index.html)　切换宿主字体

## 复验

1. 打开推荐案例，切换宿主字体。
2. 在反例上重复相同操作，检查是否出现以下现象：正文强制使用另一套字体，与宿主的字体设置脱节。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-font-family-8/results.json)

## 来源与定位

- Aragakey. · 3. 内容与 UI 强联结 · https://wxad.design/abc/font-family#3-%E5%86%85%E5%AE%B9%E4%B8%8E-ui-%E5%BC%BA%E8%81%94%E7%BB%93

[原始记录与字段证据](references/sources.json)

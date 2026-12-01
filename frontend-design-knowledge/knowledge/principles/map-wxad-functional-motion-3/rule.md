# 切换顶级导航时保留浮层外壳

相邻导航项之间可延续同一浮层并换内容，以维持浏览连续性。

## 适用情境与理由

同级导航项共享一个次级链接展示区时

分开当前目标、已挂载的浮层和内容；焦点进出与指针离开整组分别处理。

## 实现与取舍

**MUST**　分开当前目标、已挂载的浮层和内容；焦点进出与指针离开整组分别处理。

**SHOULD**　同级目录替换面板内容，外壳持续挂载；键盘可进入子项或用 Escape 返回。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

多个可以同时打开的独立工具菜单被强制共享唯一外壳。 切换顶级目录时销毁面板并重播入场。

复用浮层要求正确替换读屏内容和焦点归属。

## 操作与参数

本地工程示例：在顶级目录间切换并选择子项。同级目录替换面板内容，外壳持续挂载；键盘可进入子项或用 Escape 返回。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-functional-motion-3/recommended](examples/recommended/index.html)　同级目录替换面板内容，外壳持续挂载；键盘可进入子项或用 Escape 返回。
- [principle/map-wxad-functional-motion-3/avoid](examples/avoid/index.html)　切换顶级目录时销毁面板并重播入场。
- [principle/map-wxad-functional-motion-3/comparison](examples/comparison/index.html)　在顶级目录间切换并选择子项

## 复验

1. 打开推荐案例，在顶级目录间切换并选择子项。
2. 在反例上重复相同操作，检查是否出现以下现象：切换顶级目录时销毁面板并重播入场。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-functional-motion-3/results.json)

## 来源与定位

- Aragakey. · 优雅的下拉导航：NavigationMenu · https://wxad.design/abc/functional-motion#%E4%BC%98%E9%9B%85%E7%9A%84%E4%B8%8B%E6%8B%89%E5%AF%BC%E8%88%AA%EF%BC%9Anavigationmenu

[原始记录与字段证据](references/sources.json)

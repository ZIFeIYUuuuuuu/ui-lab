# 放大后仍是同一个可操作对象

缩略图放大后，用户本能地想用同一个对象或动作缩回去。若已变成另一个完全不同的控件，回路就断了。

## 迁移前先弄清它解决什么

保留对象标识、操作方向和可见返回入口。从放大中途按回退，视图应从当前位置重新定位。焦点回到原入口时继续支持同样的打开方式。

## 适用边界

共享身份要求布局源可测量，并给触控拖拽留出空间。

## 打开对应实例

填写批注，在灯箱双击放大、平移再关闭，核对原稿批注。

- [`principle/map-wxad-wxad12-3/recommended`](examples/recommended/index.html)。填写批注，在灯箱双击放大、平移再关闭，核对原稿批注。
- [`principle/map-wxad-wxad12-3/avoid`](examples/avoid/index.html)。关闭放大视图会清除当前批注。
- [`principle/map-wxad-wxad12-3/comparison`](examples/comparison/index.html)。填写批注，在灯箱双击放大、平移再关闭，核对原稿批注。 对照观察：关闭放大视图会清除当前批注。

## 把验收条件带回业务

放大后的同一对象仍能用原操作缩回，测试快速反向。

## 相关规则与源码

[卡片到详情保持图像身份](#/knowledge/principle/map-wxad-wxad-21)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

[V3 操作录屏](../../../reports/quality-evolution/evidence/iteration-1-motion/map-wxad-wxad12-3--recommended.webm)

## 来源

- Aragakey. · 时钟转盘 · [原文位置](https://wxad.design/abc/wxad12#%E6%97%B6%E9%92%9F%E8%BD%AC%E7%9B%98)

[原始记录与字段证据](references/sources.json)

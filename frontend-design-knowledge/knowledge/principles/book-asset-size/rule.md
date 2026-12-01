# 按目标展示尺寸选图标和截图

大图标用专门绘制版或给小图标配容器；细小截图在窄画布重截图或局部裁切。

## 适用情境与理由

图标、产品截图与小标志

放大或缩小仍会改变细节比例和辨识。

## 实现与取舍

**MUST**　大图标用专门绘制版或给小图标配容器；细小截图在窄画布重截图或局部裁切。

**SHOULD**　小尺寸只保留单一粗轮廓与镜柄；放大时增加镜框细节。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

缩小时仍使用发丝线和完整细节，线条变得难以分辨。

不得用放大矢量无损来代替视觉检查

## 操作与参数

本地工程示例：缩小图标展示尺寸。小尺寸只保留单一粗轮廓与镜柄；放大时增加镜框细节。 数值、文案和示例状态均属于此次实现。

初次打开推荐示例时可操作的控件如下。

- 显示尺寸 16px　12–80，步长 1，初值 16

## 可运行实例

- [principle/book-asset-size/recommended](examples/recommended/index.html)　小尺寸只保留单一粗轮廓与镜柄；放大时增加镜框细节。
- [principle/book-asset-size/avoid](examples/avoid/index.html)　缩小时仍使用发丝线和完整细节，线条变得难以分辨。
- [principle/book-asset-size/comparison](examples/comparison/index.html)　缩小图标展示尺寸

## 复验

1. 打开推荐案例，缩小图标展示尺寸。
2. 在反例上重复相同操作，检查是否出现以下现象：缩小时仍使用发丝线和完整细节，线条变得难以分辨。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--book-asset-size/results.json)

## 来源与定位

- Adam Wathan & Steve Schoger · 万物皆有预定尺寸 · 印刷页 181 · local-book:refactoring-ui-book#page=197
- Adam Wathan & Steve Schoger · 万物皆有预定尺寸 · 印刷页 182 · local-book:refactoring-ui-book#page=198

[原始记录与字段证据](references/sources.json)

# 把界面修改绑定到选中的对象

只想给选中的封面加红色强调线，提交后却发现同类卡片一起变了。

## 迁移前先弄清它解决什么

从当前选择取得对象 ID，并在写样式时把它当作必要条件。对象失效或改变选择时提示重新确认。复验时检查被选卡片和它相邻的同类型卡片。

## 适用边界

局部编辑容易忽略同一变体在其他状态的共用样式。

## 试出两种做法的差别

选择封面或内页，拖动尺寸柄再撤销；检查旁侧对象宽度。

- [`principle/map-wxad-figma-make-5/recommended`](examples/recommended/index.html)。选择封面或内页，拖动尺寸柄再撤销；检查旁侧对象宽度。
- [`principle/map-wxad-figma-make-5/avoid`](examples/avoid/index.html)。调整一个对象同时改变其他对象。
- [`principle/map-wxad-figma-make-5/comparison`](examples/comparison/index.html)。选择封面或内页，拖动尺寸柄再撤销；检查旁侧对象宽度。 对照观察：调整一个对象同时改变其他对象。

## 这次在页面上核对什么

改变目标选择后提交修改，验证其他对象保持原样。


## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-wxad-figma-make-5/results.json)

## 来源

- Aragakey. · 快速选择元素修改 · [原文位置](https://wxad.design/abc/figma-make#%E5%BF%AB%E9%80%9F%E9%80%89%E6%8B%A9%E5%85%83%E7%B4%A0%E4%BF%AE%E6%94%B9)

[原始记录与字段证据](references/sources.json)

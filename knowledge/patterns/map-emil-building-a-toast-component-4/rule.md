# 通知堆用索引表达前后层级

三条通知叠起来时，最新一条在前面。关掉中间那条后，后排应补到空位，视觉层级不能留在原索引。

## 模式如何工作

从当前通知顺序推导变换，用实际高度计算展开位置。折叠时留出可识别层级，展开时提供真实可操作列表。视觉堆叠、状态队列和公告职责分别处理。

## 适用边界

动画堆提高密度，但持久错误与主要操作仍需可访问入口。

## 打开对应实例

添加多条更新，悬停展开通知栈，移走中间项，再核对数量与位置。

- [`pattern/map-emil-building-a-toast-component-4/recommended`](examples/recommended/index.html)。添加多条更新，悬停展开通知栈，移走中间项，再核对数量与位置。
- [`pattern/map-emil-building-a-toast-component-4/avoid`](examples/avoid/index.html)。关闭库的堆叠模式，通知占用独立行。
- [`pattern/map-emil-building-a-toast-component-4/comparison`](examples/comparison/index.html)。添加多条更新，悬停展开通知栈，移走中间项，再核对数量与位置。 对照观察：关闭库的堆叠模式，通知占用独立行。

## 把验收条件带回业务

比较堆叠与展开索引，测试关闭中间项时的后继位置。

## 相关规则与源码

[堆叠 Toast](#/knowledge/pattern/stacked-toast)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Emil Kowalski · Stacking toasts · [原文位置](https://emilkowal.ski/ui/building-a-toast-component#stacking-toasts)

[原始记录与字段证据](references/sources.json)

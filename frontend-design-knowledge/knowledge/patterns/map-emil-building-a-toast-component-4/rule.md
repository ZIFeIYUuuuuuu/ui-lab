# 通知堆用索引表达前后层级

作者按堆叠顺序计算间距与缩放，较前通知决定堆叠的视觉基准。

## 适用情境与理由

多条暂态通知需要保留历史且避免遮住正文

作者按堆叠顺序计算间距与缩放，较前通知决定堆叠的视觉基准。

## 实现与取舍

**MUST**　分离折叠堆、展开队列和实时公告，按实际高度计算展开位置。

**SHOULD**　折叠时按索引设置位移、缩放与层级；展开时按每条实际高度累加间距。新通知只在独立 live 区公告一次。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

把必须处理的长表单错误全部堆到瞬时通知后排。 通知共用同一位置和层级；新增或移除后后排内容互相遮盖。

动画堆提高密度，但持久错误与主要操作仍需可访问入口。

## 操作与参数

本地工程示例：连续添加通知并展开或收起。折叠时按索引设置位移、缩放与层级；展开时按每条实际高度累加间距。新通知只在独立 live 区公告一次。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [pattern/map-emil-building-a-toast-component-4/recommended](examples/recommended/index.html)　折叠时按索引设置位移、缩放与层级；展开时按每条实际高度累加间距。新通知只在独立 live 区公告一次。
- [pattern/map-emil-building-a-toast-component-4/avoid](examples/avoid/index.html)　通知共用同一位置和层级；新增或移除后后排内容互相遮盖。
- [pattern/map-emil-building-a-toast-component-4/comparison](examples/comparison/index.html)　连续添加通知并展开或收起

## 复验

1. 打开推荐案例，连续添加通知并展开或收起。
2. 在反例上重复相同操作，检查是否出现以下现象：通知共用同一位置和层级；新增或移除后后排内容互相遮盖。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/pattern--map-emil-building-a-toast-component-4/results.json)

## 来源与定位

- Emil Kowalski · Stacking toasts · https://emilkowal.ski/ui/building-a-toast-component#stacking-toasts

[原始记录与字段证据](references/sources.json)

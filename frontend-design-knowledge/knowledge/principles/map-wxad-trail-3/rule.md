# 用不同响应速度表现拖尾

示例以快速近端和迟缓远端塑造同一本体的惯性拉伸。

## 适用情境与理由

具有两端、且允许轻量形变的装饰线或指示物

把两个伪端点映射到同一视觉层，跟手端响应优先，离开时归静态形状。

## 实现与取舍

**MUST**　把两个伪端点映射到同一视觉层，跟手端响应优先，离开时归静态形状。

**SHOULD**　装饰层跟随真实指针坐标，用独立速度状态追踪，焦点和点击目标保持稳定。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

范围控制拖动时故意让真正的滑块值滞后于用户输入。 装饰层立即跳到输入位置，两端同时移动。

延迟端过慢会使轨迹显得黏滞，访问状态仍需直接。

## 操作与参数

本地工程示例：移动指针或以方向键移动。装饰层跟随真实指针坐标，用独立速度状态追踪，焦点和点击目标保持稳定。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-wxad-trail-3/recommended](examples/recommended/index.html)　装饰层跟随真实指针坐标，用独立速度状态追踪，焦点和点击目标保持稳定。
- [principle/map-wxad-trail-3/avoid](examples/avoid/index.html)　装饰层立即跳到输入位置，两端同时移动。
- [principle/map-wxad-trail-3/comparison](examples/comparison/index.html)　移动指针或以方向键移动

## 复验

1. 打开推荐案例，移动指针或以方向键移动。
2. 在反例上重复相同操作，检查是否出现以下现象：装饰层立即跳到输入位置，两端同时移动。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-wxad-trail-3/results.json)

## 来源与定位

- Aragakey. · 不是 2 个元素，而是同个元素的 2 个端点 · https://wxad.design/abc/trail#%E4%B8%8D%E6%98%AF-2-%E4%B8%AA%E5%85%83%E7%B4%A0%EF%BC%8C%E8%80%8C%E6%98%AF%E5%90%8C%E4%B8%AA%E5%85%83%E7%B4%A0%E7%9A%84-2-%E4%B8%AA%E7%AB%AF%E7%82%B9

[原始记录与字段证据](references/sources.json)

# 装饰性指针反馈可以用弹簧插值

作者在装饰图形比较直接跟随与弹簧插值，说明功能性读数仍可能需要即时。

## 适用情境与理由

指针让装饰表面渐近调整时

将原始指针和表现层弹簧分离；重新移动时从当前值和速度继续。

## 实现与取舍

**MUST**　将原始指针和表现层弹簧分离；重新移动时从当前值和速度继续。

**SHOULD**　装饰层跟随真实指针坐标，用独立速度状态追踪，焦点和点击目标保持稳定。

**MAY**　在同一输入下使用下方对照入口复验。

## 反例与边界

用装饰弹簧对实际交易读数插值。 装饰层立即跳到输入位置，两端同时移动。

弹簧有追随延迟；用户在读精确坐标时不能加同样滞后。

## 操作与参数

本地工程示例：移动指针或以方向键移动。装饰层跟随真实指针坐标，用独立速度状态追踪，焦点和点击目标保持稳定。 数值、文案和示例状态均属于此次实现。

## 可运行实例

- [principle/map-emil-good-vs-great-animations-5/recommended](examples/recommended/index.html)　装饰层跟随真实指针坐标，用独立速度状态追踪，焦点和点击目标保持稳定。
- [principle/map-emil-good-vs-great-animations-5/avoid](examples/avoid/index.html)　装饰层立即跳到输入位置，两端同时移动。
- [principle/map-emil-good-vs-great-animations-5/comparison](examples/comparison/index.html)　移动指针或以方向键移动

## 复验

1. 打开推荐案例，移动指针或以方向键移动。
2. 在反例上重复相同操作，检查是否出现以下现象：装饰层立即跳到输入位置，两端同时移动。
3. 在并排视图比较状态和布局；实际运行记录见单元元数据。

## 迁移与运行证据

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [本次 Chrome 验收记录](../../../reports/remaining-evidence/principle--map-emil-good-vs-great-animations-5/results.json)

## 来源与定位

- Emil Kowalski · Spring-based interactions · https://emilkowal.ski/ui/good-vs-great-animations#spring-based-interactions

[原始记录与字段证据](references/sources.json)

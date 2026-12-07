# 模拟惯性滚动要验证低帧率

惯性滚动在高刷新率下像原生，一到低帧率机器上就拖黏或突然跃出边界。

## 实现从哪里入手

用真实经过的毫秒推进位移，不把一次渲染当成固定物理时间。变慢、抬手、触底及再次接触都要试。新的操作取代旧的动画请求，边界处清掉残余速度。

## 适用边界

自实现需要承担滚动、键盘、性能和辅助技术责任。

## 试出两种做法的差别

拖动长目录后松开，在选定采样频率下读取实际滚动距离与帧间隔。

- [`technique/map-wxad-scroll-mock-6/recommended`](examples/recommended/index.html)。拖动长目录后松开，在选定采样频率下读取实际滚动距离与帧间隔。
- [`technique/map-wxad-scroll-mock-6/avoid`](examples/avoid/index.html)。关闭组件的释放惯性，拖动结束后几乎不再移动。
- [`technique/map-wxad-scroll-mock-6/comparison`](examples/comparison/index.html)。拖动长目录后松开，在选定采样频率下读取实际滚动距离与帧间隔。 对照观察：关闭组件的释放惯性，拖动结束后几乎不再移动。

## 这次在页面上核对什么

验证低频更新下积累时间、惯性终止、滚动边界和打断。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Aragakey. · 模拟存在的问题 · [原文位置](https://wxad.design/abc/scroll-mock#%E6%A8%A1%E6%8B%9F%E5%AD%98%E5%9C%A8%E7%9A%84%E9%97%AE%E9%A2%98)

[原始记录与字段证据](references/sources.json)

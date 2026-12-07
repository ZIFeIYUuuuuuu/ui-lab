# 用边界显明折叠面板的展开

折叠项展开后，标题还是一行列表的样子，内容却像下一项开头，视觉归属含混。

## 迁移前先弄清它解决什么

展开时让容器边界和留白接住内容，标题的状态和辅助符号一起更新。核对连续展开、正文换行、键盘焦点与折回时的轮廓。

## 适用边界

放大间距有助理解组关系，也会导致下方内容位移。

## 打开对应实例

展开印刷参数和交付记录，核对标题与展开区的边界。

- [`principle/map-wxad-springen2-4/recommended`](examples/recommended/index.html)。展开印刷参数和交付记录，核对标题与展开区的边界。
- [`principle/map-wxad-springen2-4/avoid`](examples/avoid/index.html)。展开内容缺少分界。
- [`principle/map-wxad-springen2-4/comparison`](examples/comparison/index.html)。展开印刷参数和交付记录，核对标题与展开区的边界。 对照观察：展开内容缺少分界。

## 把验收条件带回业务

展开后容器边距、边界和正文状态需要同时可读。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-wxad-springen2-4/results.json)

## 来源

- Aragakey. · 折叠面板 Collapse · [原文位置](https://wxad.design/abc/springen2#%E6%8A%98%E5%8F%A0%E9%9D%A2%E6%9D%BF-collapse)

[原始记录与字段证据](references/sources.json)

# 源码所有权与交付速度有取舍

要在一周内交付符合品牌的对话框，下载一份组件源码很快，但之后谁维护焦点和键盘规则并不显然。

## 迁移前先弄清它解决什么

把可读源码、交互原语和主题样式分开纳入决策。先改真实按钮或表单，再亲手回归 Escape、焦点归还和嵌套浮层。比较的是后续要维护的行为范围。

## 适用边界

自由度增加意味着升级、回归和质量需要自己承担。

## 在样例中找这条线索

在源码对照器右侧修改 border-radius，再核对预览圆角。

- [`principle/map-wxad-shadcn-3/recommended`](examples/recommended/index.html)。在源码对照器右侧修改 border-radius，再核对预览圆角。
- [`principle/map-wxad-shadcn-3/avoid`](examples/avoid/index.html)。改动值不会进入组件预览。
- [`principle/map-wxad-shadcn-3/comparison`](examples/comparison/index.html)。在源码对照器右侧修改 border-radius，再核对预览圆角。 对照观察：改动值不会进入组件预览。

## 迁移后的复验

从改真实组件出发比较依赖原语与自有源码的维护任务。


## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--map-wxad-shadcn-3/results.json)

## 来源

- Aragakey. · 自由度和掌控感的建立 · [原文位置](https://wxad.design/abc/shadcn#%E8%87%AA%E7%94%B1%E5%BA%A6%E5%92%8C%E6%8E%8C%E6%8E%A7%E6%84%9F%E7%9A%84%E5%BB%BA%E7%AB%8B)

[原始记录与字段证据](references/sources.json)

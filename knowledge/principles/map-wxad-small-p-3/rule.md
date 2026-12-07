# 用画面指向建立对话所指

讨论界面时，有人说“把这里收紧一点”。如果没有可见所指，讨论会卡在“到底是哪里”。

## 迁移前先弄清它解决什么

用指示框、标记和一句可读描述标明当前对象。元素移动后更新位置。如果目标已被卸载，隐藏标记并保留记录供人复现，而不要把它挪到附近的另一项。

## 适用边界

装饰指针可能干扰用户交互，且仅靠空间位置难以服务读屏。

## 打开对应实例

在图板选中对象并发起引用，检查会话里能否定位所指。

- [`principle/map-wxad-small-p-3/recommended`](examples/recommended/index.html)。在图板选中对象并发起引用，检查会话里能否定位所指。
- [`principle/map-wxad-small-p-3/avoid`](examples/avoid/index.html)。引用只剩“这里”。
- [`principle/map-wxad-small-p-3/comparison`](examples/comparison/index.html)。在图板选中对象并发起引用，检查会话里能否定位所指。 对照观察：引用只剩“这里”。

## 把验收条件带回业务

高亮跟随对象身份；对话的视觉指向与可读描述一同迁移。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DesignDecisions](../../shared/quality-scenarios/DesignDecisions.jsx)

## 来源

- Aragakey. · 给 AI 一个指针：小 p 是一位组员 · [原文位置](https://wxad.design/abc/small-p#%E7%BB%99-ai-%E4%B8%80%E4%B8%AA%E6%8C%87%E9%92%88%EF%BC%9A%E5%B0%8F-p-%E6%98%AF%E4%B8%80%E4%BD%8D%E7%BB%84%E5%91%98)

[原始记录与字段证据](references/sources.json)

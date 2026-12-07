# 用低保真先定结构

团队还没决定哪些信息应该放在首屏，评审却已经围着品牌色和图标细节打转。

## 迁移前先弄清它解决什么

临时用灰阶和简化形状把注意力集中在分区、顺序与主要动作。宽和窄两种画布都先排通，再恢复色彩与质感。低保真阶段仍可用真实长短内容检验布局。

## 适用边界

品牌素材本身决定内容结构的场景。

## 试出两种做法的差别

直接拉伸线框节点，先检查内容区与主操作的相对尺寸。

- [`principle/book-defer-detail/recommended`](examples/recommended/index.html)。直接拉伸线框节点，先检查内容区与主操作的相对尺寸。
- [`principle/book-defer-detail/avoid`](examples/avoid/index.html)。装饰色先于结构占据注意力。
- [`principle/book-defer-detail/comparison`](examples/comparison/index.html)。直接拉伸线框节点，先检查内容区与主操作的相对尺寸。 对照观察：装饰色先于结构占据注意力。

## 这次在页面上核对什么

低保真阶段需要验证结构选择，单纯减弱色彩不足。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DesignDecisions](../../shared/quality-scenarios/DesignDecisions.jsx)

## 来源

- Adam Wathan & Steve Schoger · 细节在后 · 印刷页 10 · local-book:refactoring-ui-book#page=11
- Adam Wathan & Steve Schoger · 细节在后 · 印刷页 11 · local-book:refactoring-ui-book#page=13

[原始记录与字段证据](references/sources.json)

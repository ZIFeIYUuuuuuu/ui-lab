# HoverFill 悬浮填充

让同组目标的反馈连续起来。

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 跨同组目标时，反馈不该重来

指针在相邻同级目标之间快速扫过，三个独立背景会轮流淡入淡出。用户正在扫一组对象，视觉反馈却像不断离开旧空间、进入新空间。

## 共享底色和持久选中各有主人

显式分组中只放一层共享背景，目标位置变化时移动背景层，按钮本身不改尺寸。初次移入根据左右方向偏移 4px，随后跨项连续移动。按钮与卡片的点击状态保留独立勾选；Tabs 的选中由激活状态决定，悬停另一项不会悄悄切换页面。

推荐入口：Example `interaction/hover-fill/recommended`，[knowledge/interactions/hover-fill/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `interaction/hover-fill/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `interaction/hover-fill/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 测量目标，移动背景层

背景跨项 180ms，初次 scale(.98)；卡片不放大内容。ResizeObserver 监听容器尺寸变化；几何测量在目标改变时执行，CSS 插值其余帧。pointer-events:none 保证背景不拦截操作。键盘焦点与触屏点击均可访问。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 独立淡入造成怎样的断裂

反例对每一项独立重播 500ms 淡入，跨项存在重新出现的断裂。选中标记仍保留，因此可将瞬时 Hover 与持久选中分开观察。

## 可执行的规则

- MUST：推荐页面执行本节验收路径时，保持操作结果与可见状态一致。对照 `interaction/hover-fill/recommended`；源码路径 `knowledge/interactions/hover-fill/implementation/Component.jsx`。
- SHOULD：默认使用推荐策略与上述参数；偏离时记录业务原因和相同操作的验证结果。对照 `interaction/hover-fill/comparison`；路径 `knowledge/interactions/hover-fill/examples/comparison/index.html`。
- MUST：不要把本节反例中的具体问题带入推荐实现。对照 `interaction/hover-fill/avoid`；路径 `knowledge/interactions/hover-fill/examples/avoid/Demo.jsx`。
- MAY：调节工作台中已暴露的参数或重放案例，帮助区分状态与动效。参数范围以此文章和实际控件为准；对应 `interaction/hover-fill/recommended`。

这里的 MUST 用于交互与证据完整性；设计偏好通常采用 SHOULD，不应把一组演示色值、圆角或毫秒数当成所有产品的强制规范。

## 从 A 到 B，再回到 A

空白进入第一项，跨至第二项、立即返回、离开整组；选择 A 后悬停 B；键盘逐项聚焦、Esc，Tabs 左右方向键；触屏点击卡片和标签。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 同一父级不等于同一语义组

只适用于语义同组目标。危险按钮、独立卡片、主次混排不应仅因 DOM 同父级就共享反馈。这里实现是原生几何层，不声称复刻作者的完整 Springen 组件。

原始文章、库和本地实现承担不同职责：来源解释设计语境，第三方库提供已存在的基础机制，本地组件给出本次可运行的选择。安装依赖不等于验收通过，浏览器交互通过也不等于规则已获人工批准。该案例的文案与数据为本地演示内容，不用于替代供应商或模型行为；本功能不依赖此类外部服务。

## 相关知识与来源

- `recipe/toolbar-button`：仅保留原始关联，本批未建设。
- `recipe/compact-action-card`：仅保留原始关联，本批未建设。

- [Aragakey. · 悬浮填充 HoverFill](https://wxad.design/abc/springen#%E6%82%AC%E6%B5%AE%E5%A1%AB%E5%85%85-hoverfill)，原始核验方式 `article`。
- [Aragakey. · 共享背景](https://wxad.design/abc/springen#%E5%85%B1%E4%BA%AB%E8%83%8C%E6%99%AF)，原始核验方式 `article`。
- [Aragakey. · 作为轻量卡片](https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E5%8D%A1%E7%89%87)，原始核验方式 `article`。
- [Aragakey. · 作为轻量输入框](https://wxad.design/abc/springen#%E4%BD%9C%E4%B8%BA%E8%BD%BB%E9%87%8F%E8%BE%93%E5%85%A5%E6%A1%86)，原始核验方式 `article`。
- [Aragakey. · 标签页 Tabs](https://wxad.design/abc/springen#%E6%A0%87%E7%AD%BE%E9%A1%B5-tabs)，原始核验方式 `article`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。

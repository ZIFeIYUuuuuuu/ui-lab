# 抽屉滚动与拖拽仲裁

一条手势只能有一个当前主人。

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 先分清这次手势属于谁

内容里向下拖可能是在回看列表，也可能是在关闭抽屉。若不看滚动祖先和边界就移动面板，惯性到顶时尤其容易误关，用户会丢掉阅读位置。

## 滚动边界、冷却和停靠

采用 Vaul 的滚动仲裁，不重新实现手势识别。正文是独立滚动区，把手是明确的拖动入口；内容未到顶时保持滚动归属。停靠点 .55 与 .9 让面板能在半屏与展开之间稳定落位，同时保留显式关闭按钮。

推荐入口：Example `interaction/drawer-dismiss/recommended`，[knowledge/interactions/drawer-dismiss/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `interaction/drawer-dismiss/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `interaction/drawer-dismiss/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 距离阈值不等于停靠释放算法

scrollLockTimeout=500ms，停靠点占视口 .55/.9。closeThreshold=.25 是非停靠模式的距离比例参数；有 snapPoints 时释放走停靠算法，不能声称该参数直接控制每次关闭。安装源码中快速释放分支速度阈值为 .4px/ms；此处不将内部常量暴露成虚假的可调 API。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 滚回顶部就退出的冲突

反例在正文滚动回到 0 或触摸移动时立即关闭，明确制造“滚动被当成退出”的冲突。把手、内容和关闭按钮仍存在，方便对比同一阅读动作。

## 可执行的规则

- MUST：推荐页面执行本节验收路径时，保持操作结果与可见状态一致。对照 `interaction/drawer-dismiss/recommended`；源码路径 `knowledge/interactions/drawer-dismiss/implementation/Component.jsx`。
- SHOULD：默认使用推荐策略与上述参数；偏离时记录业务原因和相同操作的验证结果。对照 `interaction/drawer-dismiss/comparison`；路径 `knowledge/interactions/drawer-dismiss/examples/comparison/index.html`。
- MUST：不要把本节反例中的具体问题带入推荐实现。对照 `interaction/drawer-dismiss/avoid`；路径 `knowledge/interactions/drawer-dismiss/examples/avoid/Demo.jsx`。
- MAY：调节工作台中已暴露的参数或重放案例，帮助区分状态与动效。参数范围以此文章和实际控件为准；对应 `interaction/drawer-dismiss/recommended`。

这里的 MUST 用于交互与证据完整性；设计偏好通常采用 SHOULD，不应把一组演示色值、圆角或毫秒数当成所有产品的强制规范。

## 慢放、快甩与取消都要做

打开后滚动正文，回到顶，等待冷却再拖；把手短距离慢放、长距离慢放、短距离快甩、向上拖至另一档、手势取消、反复打开与 Esc。移动触摸路径另外记录。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 触摸模拟与真机的边界

适用于可容忍关闭的移动浏览流程；未保存内容必须另行设计退出保护。真实 iOS 惯性、系统软键盘和辅助技术需要真机复验，Chromium 触摸模拟不能替代它们。

原始文章、库和本地实现承担不同职责：来源解释设计语境，第三方库提供已存在的基础机制，本地组件给出本次可运行的选择。安装依赖不等于验收通过，浏览器交互通过也不等于规则已获人工批准。该案例的文案与数据为本地演示内容，不用于替代供应商或模型行为；本功能不依赖此类外部服务。

## 相关知识与来源

- `technique/direct-drawer-transform`：仅保留原始关联，本批未建设。
- `recipe/filter-drawer`：仅保留原始关联，本批未建设。

- [Emil Kowalski · Scrolling](https://emilkowal.ski/ui/building-a-drawer-component#scrolling)，原始核验方式 `article`。
- [Emil Kowalski · Snap points](https://emilkowal.ski/ui/building-a-drawer-component#snap-points)，原始核验方式 `article`。
- [Emil Kowalski · Background animation](https://emilkowal.ski/ui/building-a-drawer-component#background-animation)，原始核验方式 `article`。
- [Emil Kowalski · Drag gesture](https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture)，原始核验方式 `article`。
- [Emil Kowalski · Inputs](https://emilkowal.ski/ui/building-a-drawer-component#inputs)，原始核验方式 `article`。
- [Aragakey. · 滑动交互](https://wxad.design/abc/drawer#%E6%BB%91%E5%8A%A8%E4%BA%A4%E4%BA%92)，原始核验方式 `article`。
- [Aragakey. · 连接](https://wxad.design/abc/drawer#%E8%BF%9E%E6%8E%A5)，原始核验方式 `article`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。

## 单独比较距离关闭阈值

Example `interaction/drawer-dismiss/comparison-thresholds`：[关闭停靠点后的 15% 与 65% 对照](examples/comparison-thresholds/index.html)，路径 `knowledge/interactions/drawer-dismiss/examples/comparison-thresholds/index.html`。两边实际传入 snapEnabled=false；以相同 240px 慢拖比较关闭和复位。必须控制释放速度，避免把速度分支误认为距离阈值。较低阈值和较高阈值各有场景，不把比例本身标成错误；之前的 Avoid 展示的是滚动误关问题。

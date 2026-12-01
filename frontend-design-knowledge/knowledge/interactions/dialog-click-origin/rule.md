# 从触发位置展开对话框

从哪里打开，就交代哪里。

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 多个入口如何保留空间来源

同一项目有多个入口时，中心缩放虽然简单，却不能表达这次详情属于刚才哪个动作。触发起点是可以在很低成本下保留下来的空间线索。

## 把视口坐标转成局部原点

指针激活时记录 clientX/clientY；键盘激活用触发器矩形中心。打开后测量 Dialog 矩形，将视口坐标减去矩形左上角得到局部 transform-origin。尺寸只测量一次，后续用 transform 和 opacity 插值。关闭时将焦点归还实际入口。

推荐入口：Example `interaction/dialog-click-origin/recommended`，[knowledge/interactions/dialog-click-origin/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `interaction/dialog-click-origin/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `interaction/dialog-click-origin/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 一次测量与焦点归还

起始 scale(.8)，默认 220ms，可调 100–600ms；最终 scale(1)、opacity=1。Radix 负责焦点陷阱、标题关联、Esc。减少动态时不调用 animate，直接呈现完整对话框。选择 .8 来自原始记录，时长和缓动是本地推导。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 固定中心丢失了什么

反例不管点击位置，都从内容中心缩放。内容、对话框最终位置、触发按钮和持续时间保持一致，仅改变空间来源。

## 可执行的规则

- MUST：推荐页面执行本节验收路径时，保持操作结果与可见状态一致。对照 `interaction/dialog-click-origin/recommended`；源码路径 `knowledge/interactions/dialog-click-origin/implementation/Component.jsx`。
- SHOULD：默认使用推荐策略与上述参数；偏离时记录业务原因和相同操作的验证结果。对照 `interaction/dialog-click-origin/comparison`；路径 `knowledge/interactions/dialog-click-origin/examples/comparison/index.html`。
- MUST：不要把本节反例中的具体问题带入推荐实现。对照 `interaction/dialog-click-origin/avoid`；路径 `knowledge/interactions/dialog-click-origin/examples/avoid/Demo.jsx`。
- MAY：调节工作台中已暴露的参数或重放案例，帮助区分状态与动效。参数范围以此文章和实际控件为准；对应 `interaction/dialog-click-origin/recommended`。

这里的 MUST 用于交互与证据完整性；设计偏好通常采用 SHOULD，不应把一组演示色值、圆角或毫秒数当成所有产品的强制规范。

## 鼠标、键盘与减少动态

从左、中、右按钮打开，比较 transform-origin；用 Tab+Enter 打开，检查输入焦点和 Esc 返回；快速开合；切换 reduced-motion，确认没有正在运行的缩放动画。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 起点不应改变最终可用位置

适用于需要保留归属的详情或确认。不能为遵循起点把 Dialog 推到视口外；此例只改变缩放原点，不改变最终居中布局。跨窗口触发、连续拖动触发不在此例范围。

原始文章、库和本地实现承担不同职责：来源解释设计语境，第三方库提供已存在的基础机制，本地组件给出本次可运行的选择。安装依赖不等于验收通过，浏览器交互通过也不等于规则已获人工批准。该案例的文案与数据为本地演示内容，不用于替代供应商或模型行为；本功能不依赖此类外部服务。

## 相关知识与来源

- `recipe/contextual-dialog`：仅保留原始关联，本批未建设。

- [Aragakey. · 点击来源放大](https://wxad.design/abc/spross#%E7%82%B9%E5%87%BB%E6%9D%A5%E6%BA%90%E6%94%BE%E5%A4%A7)，原始核验方式 `article`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。

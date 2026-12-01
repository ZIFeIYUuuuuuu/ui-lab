# 动效服务任务

让变化有来处，也有去处。

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 切换内容时，人会失去哪些线索

编辑标题后进入预览，用户需要确认眼前的是刚才那份文档。如果只是突然替换内容，步骤关系很弱；如果绕一圈再出现，动画又会抢过任务本身。

## 用步骤方向交代前后关系

本地示例把编辑、预览、完成放在同一任务容器中，标题作为同一个状态保留。向前时内容从右侧轻移入，返回时从左侧移入。步骤轨道同步标识当前位置。平移交代前后顺序，透明度帮助切换内容；既不制造假加载，也不等动画结束才接收下一次操作。

推荐入口：Example `principle/functional-motion/recommended`，[knowledge/principles/functional-motion/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `principle/functional-motion/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `principle/functional-motion/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 动画只插值，不拥有业务状态

默认 220ms，可调 100–600ms；位移 16px；cubic-bezier(.2,.8,.2,1)。状态先更新，Web Animations API 只负责视觉插值。再次操作先取消旧动画，从新步骤呈现；减少动态时直接切换。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 无关旋转为什么增加负担

反例使用 1600ms 旋转和大幅缩放。它仍完成同一任务，但内容在阅读前经历无关轨迹。观察等待感而不是把转圈当作异步业务进度。

## 可执行的规则

- MUST：推荐页面执行本节验收路径时，保持操作结果与可见状态一致。对照 `principle/functional-motion/recommended`；源码路径 `knowledge/principles/functional-motion/implementation/Component.jsx`。
- SHOULD：默认使用推荐策略与上述参数；偏离时记录业务原因和相同操作的验证结果。对照 `principle/functional-motion/comparison`；路径 `knowledge/principles/functional-motion/examples/comparison/index.html`。
- MUST：不要把本节反例中的具体问题带入推荐实现。对照 `principle/functional-motion/avoid`；路径 `knowledge/principles/functional-motion/examples/avoid/Demo.jsx`。
- MAY：调节工作台中已暴露的参数或重放案例，帮助区分状态与动效。参数范围以此文章和实际控件为准；对应 `principle/functional-motion/recommended`。

这里的 MUST 用于交互与证据完整性；设计偏好通常采用 SHOULD，不应把一组演示色值、圆角或毫秒数当成所有产品的强制规范。

## 编辑、返回与反向中断

修改标题，前进、返回、完成、重新编辑；在动画未结束时反向操作。确认标题不丢失、步骤与内容一致、没有禁用输入等待动画。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 什么时候应直接切换

适用于解释同一任务的阶段变化；高频瞬时入口通常更适合直接显示。这里只演示步骤和状态空间关系，不宣称覆盖所有功能动效。

原始文章、库和本地实现承担不同职责：来源解释设计语境，第三方库提供已存在的基础机制，本地组件给出本次可运行的选择。安装依赖不等于验收通过，浏览器交互通过也不等于规则已获人工批准。该案例的文案与数据为本地演示内容，不用于替代供应商或模型行为；本功能不依赖此类外部服务。

## 相关知识与来源

- `recipe/filter-drawer`：仅保留原始关联，本批未建设。
- `recipe/contextual-dialog`：仅保留原始关联，本批未建设。

- [Aragakey. · 价值一：服务功能](https://wxad.design/abc/functional-motion#%E4%BB%B7%E5%80%BC%E4%B8%80%EF%BC%9A%E6%9C%8D%E5%8A%A1%E5%8A%9F%E8%83%BD)，原始核验方式 `article`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。

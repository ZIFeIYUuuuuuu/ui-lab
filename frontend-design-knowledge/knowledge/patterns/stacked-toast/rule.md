# 堆叠 Toast

通知堆起来之后，还要读得到。

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 连续反馈为何容易变成遮挡

连续保存会产生多条反馈。如果每条都挤在相同位置，前面的操作结果会被遮住；如果全部平铺，又可能挡住整个工作区。

## 收起保留空间，展开保留阅读

使用 Sonner 的稳定 ID、堆叠位置与缩放；悬停展开以读取实际高度不同的通知，按钮展开为触屏提供同等路径。每条通知有撤销动作和关闭按钮，可左右拖走。自动关闭不是读完保证：重要信息仍应保留在原任务里。

推荐入口：Example `pattern/stacked-toast/recommended`，[knowledge/patterns/stacked-toast/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `pattern/stacked-toast/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `pattern/stacked-toast/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 计时、身份与动态高度

默认 5000ms，可调 1000–10000ms，最多可见 4 条；bottom-right；展开间距交给实际组件布局。pauseWhenPageIsHidden 开启，悬停暂停由库实现。撤销只更新本地说明，不能当成真实业务回滚凭证。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 同坐标叠放的真实问题

反例把全部通知绝对定位到同一坐标，不按动态高度累计间距，也不给悬停展开与自动退出。连续添加长短文案，可以实际看到遮挡及删除后突然露出旧项。

## 可执行的规则

- MUST：推荐页面执行本节验收路径时，保持操作结果与可见状态一致。对照 `pattern/stacked-toast/recommended`；源码路径 `knowledge/patterns/stacked-toast/implementation/Component.jsx`。
- SHOULD：默认使用推荐策略与上述参数；偏离时记录业务原因和相同操作的验证结果。对照 `pattern/stacked-toast/comparison`；路径 `knowledge/patterns/stacked-toast/examples/comparison/index.html`。
- MUST：不要把本节反例中的具体问题带入推荐实现。对照 `pattern/stacked-toast/avoid`；路径 `knowledge/patterns/stacked-toast/examples/avoid/Demo.jsx`。
- MAY：调节工作台中已暴露的参数或重放案例，帮助区分状态与动效。参数范围以此文章和实际控件为准；对应 `pattern/stacked-toast/recommended`。

这里的 MUST 用于交互与证据完整性；设计偏好通常采用 SHOULD，不应把一组演示色值、圆角或毫秒数当成所有产品的强制规范。

## 连发、展开、撤销与拖出

连续添加四条，悬停展开、点击收起、撤销、单项关闭和拖走；等到自动关闭；隐藏页面后确认暂停，再恢复。记录可见数量、状态与截图。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 通知不应替代持久信息

适用于非阻塞反馈；不可用于必须确认的错误或唯一持久记录。关闭计时、读屏播报和实际移动设备手势仍要按产品要求测量。

原始文章、库和本地实现承担不同职责：来源解释设计语境，第三方库提供已存在的基础机制，本地组件给出本次可运行的选择。安装依赖不等于验收通过，浏览器交互通过也不等于规则已获人工批准。该案例的文案与数据为本地演示内容，不用于替代供应商或模型行为；本功能不依赖此类外部服务。

## 相关知识与来源



- [Emil Kowalski · Stacking toasts](https://emilkowal.ski/ui/building-a-toast-component#stacking-toasts)，原始核验方式 `article`。
- [Emil Kowalski · Animations](https://emilkowal.ski/ui/building-a-toast-component#animations)，原始核验方式 `article`。
- [Emil Kowalski · Swiping](https://emilkowal.ski/ui/building-a-toast-component#swiping)，原始核验方式 `article`。
- [Emil Kowalski · Expanding toasts](https://emilkowal.ski/ui/building-a-toast-component#expanding-toasts)，原始核验方式 `article`。
- [Emil Kowalski · The big little details](https://emilkowal.ski/ui/building-a-toast-component#the-big-little-details)，原始核验方式 `article`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。

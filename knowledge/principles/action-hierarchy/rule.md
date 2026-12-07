# 操作的视觉层级

> 原始证据：ORIGINAL_PRACTICE。规则审核：pending。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 当前可操作示例

编辑稿名，用次级按钮预览和存稿，最后用主要操作交付并锁定版本。 三种动作都采用相同的填充权重。

以下为原规则的设计说明与早期示例记录。

## 先从工具栏里的三个动作看起

同事打开项目简报，需要先判断是继续编辑还是发布。如果保存、预览、发布都是深色填充，页面会让每个动作同时争夺注意力。这个问题与按钮做得够不够大关系不大：任务没有被视觉编码出来。

## 重量应该跟着任务阶段走

在工具栏中把发布作为当前任务的主动作，保存与预览保留文字形态；进入确认对话框后，再将确认发布设为该局部区域的主动作。两个区域处于不同任务阶段，不要求全页面永远只有一个填充按钮。相同字号下，用填充、字重和文字对比建立层级，避免通过夸大字号破坏工具栏节奏。

推荐入口：Example `principle/action-hierarchy/recommended`，[knowledge/principles/action-hierarchy/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `principle/action-hierarchy/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `principle/action-hierarchy/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 把颜色、字重与状态落到代码里

主按钮使用 #146451 背景和白字、650 字重；次操作使用透明背景和 #435159 文字、450 字重。这些是本地样例的工程参数，不是原作者的硬性配色规定。操作结果通过 status 更新；发布需要确认，取消保持草稿状态。

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 同样填充为什么难判断

所有按钮同样填充、同样字重，用户只能逐字阅读才知道区别。反例保持相同文案、操作顺序和实际发布流程，以隔离视觉权重这一变量。

## 按完整发布路径验收

先保存、预览，再打开发布确认；分别取消与确认，检查状态和焦点归还。比较两个工具栏和两个 Dialog 操作区。

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 层级也有不适用的时候

同等重要的模式选择不宜强加主次；危险动作不能仅因为重要就获得默认强调。示例只在本地更新状态，不证明真实业务发布成功。

## 相关知识与来源

- `recipe/toolbar-button`。
- `recipe/compact-action-card`。
- `recipe/contextual-dialog`。

- [Adam Wathan & Steve Schoger · 1. Use color and weight to create hierarchy instead of size](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)，原始核验方式 `public-index`。
- [Adam Wathan & Steve Schoger · 7. Not every button needs a background color](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886)，原始核验方式 `public-index`。

来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。

## V3 复验

按编辑阶段区分主命令，并验证危险动作在确认阶段才获得主权重。

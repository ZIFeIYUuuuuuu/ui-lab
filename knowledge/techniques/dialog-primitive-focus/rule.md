# 用 Dialog Primitive 管理焦点

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 当前可操作示例

用 Tab、Shift+Tab 和 Esc 检查权限窗的焦点进入、约束与返回。 手写弹层会遗漏焦点管理。

以下为原规则的设计说明与早期示例记录。

## 可见不等于输入已经迁移

打开权限设置后，眼睛已经看到弹窗，但 Tab 仍在背景工具栏里走。这不是补一个 z-index 能解决的事：显示层级和输入生命周期是两种职责。

## 把生命周期交给 Primitive

使用现有 Radix Dialog 1.1.15 的 Root、Trigger、Portal、Overlay、Content、Title、Description 和 Close。Portal 将渲染移出裁切祖先；Overlay 表达模态关系；Content 的焦点范围负责 Tab 环绕与 Escape。名称输入通过 onOpenAutoFocus 明确接收初始焦点，取消和保存通过 Close 结束，焦点回到实际 Trigger。

对应 Example `technique/dialog-primitive-focus/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/techniques/dialog-primitive-focus/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 哪些职责仍属于抽屉

入口返回、初始焦点、环绕与背景不可交互分别验证。输入名称与选择范围是真实表单；保存只改变本地状态。不要再给 Primitive 复制一套 document keydown 监听器，也不要因使用 Dialog 就声称已拥有拖动、滚动冷却或停靠点。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 在反例里找焦点逃逸

反例只 setOpen 控制可见性，既不设初始焦点也不拦截 Tab。背景计数器仍能被键盘命中并激活，Esc 不关闭，手动关闭后失焦。这些是可操作的输入缺陷，而不是外观差异。

对应 Example `technique/dialog-primitive-focus/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/techniques/dialog-primitive-focus/examples/avoid/index.html`。对照 Example `technique/dialog-primitive-focus/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 本地参数与边界

初始目标为名称输入；关闭途径为取消、保存、Escape。MUST 保留可聚焦的显式关闭入口。SHOULD 先复用现有 Primitive 而非手写完整焦点栈。

## 按真实路径验收

鼠标打开后检查 input 聚焦；Tab 与 Shift+Tab 多次循环，确认焦点始终在模态范围；Escape 和保存各走一次，确认回到入口。反例验证焦点能到背景，并通过明确关闭按钮退出。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

适用于模态编辑和确认流程。非模态辅助 Popover 应独立决定焦点语义。命名、错误说明、业务退出保护不由 Primitive 自动替你设计。

## 原始关联与可追溯来源

- `recipe/filter-drawer`：只保留原始关联，本批不建设。
- `recipe/contextual-dialog`：只保留原始关联，本批不建设。

- [Emil Kowalski · Anatomy](https://emilkowal.ski/ui/building-a-drawer-component#anatomy)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。

## V3 复验

用 Tab 循环、Escape 和关闭后焦点归还证明 Primitive 的价值。

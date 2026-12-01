# 把设计判断写成可执行规则

把“更自然”拆成可以反驳的选择。

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 形容词为什么难以交接

“做得更高级”没有说明对象、状态或任务。开发者即使写出参数，也不知道什么情况下应该沿用、什么时候必须换一种反馈。

## 从条件走到参数，而非从参数猜意图

决策工作台让操作者选择意图、当前和目标状态、元素类型、频率、方向与运动方式，然后运行同一段真实 UI。decideMotion 是可读函数，按条件返回时长、缓动、帧序列、理由和边界。它没有调用模型，更没有用固定回复冒充模型判断。

对应 Example `principle/executable-design-judgment/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/principles/executable-design-judgment/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 把覆盖条件和适用边界写出来

先判断状态是否真的变化，再判断精确输入、高频和系统减少动态是否应走即时分支。错误用短横向反馈，空间关系用有方向的小位移；退出与进入使用不同曲线。操作者选择与规则冲突时，必须说明哪个条件覆盖了偏好。例如选“错误”再选缩放，当前规则优先错误的横向提示。每个结果包含预计状态与可执行的验收描述。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 模糊描述的实际代价

反例让同一任务保留“更高级、更丝滑、更自然”的文本框，但固定使用无关 1100ms 旋转。不是在模拟某个模型一定会犯错，而是在具体展示没有条件映射时，参数与意图之间缺少可审核关系。

对应 Example `principle/executable-design-judgment/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/principles/executable-design-judgment/examples/avoid/index.html`。对照 Example `principle/executable-design-judgment/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

即时分支 0ms；错误 180ms/±4px；进入 220ms，退出 140ms；位移按按钮 4px、浮层 12px；初始缩放 .95。这些是本地工程建议，SHOULD 可因任务调整，MUST 保留理由与同路径证据。

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `knowledge/principles/executable-design-judgment/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `principle/executable-design-judgment/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `principle/executable-design-judgment/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

逐项改变七个条件，核对输出与实际 state、duration 和动画方向；同状态、高频、精确输入与 reduced-motion 走静态。快速反向不丢状态。“定位被评审元素”把焦点和描边指向真实 data-p2-target，并输出确切选择器。用这个对象说明反馈，而非写“这里不够高级”。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

这是一套有边界的项目判断，而非普适审美公式；不能覆盖真实任务差异。若需求只是没有反馈的业务失败，优先修业务状态，不能靠动效掩盖。元素大小、输入方式、退出保护和辅助技术仍需目标项目验证。

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源



- [Emil Kowalski · Transferring taste](https://emilkowal.ski/ui/agents-with-taste#transferring-taste)；原始核验方式 `article`。
- [Aragakey. · 动画词汇表](https://wxad.design/abc/facing-agents-and-designers#%E5%8A%A8%E7%94%BB%E8%AF%8D%E6%B1%87%E8%A1%A8)；原始核验方式 `article`。
- [Aragakey. · 讨论与走查](https://wxad.design/abc/facing-agents-and-designers#%E8%AE%A8%E8%AE%BA%E4%B8%8E%E8%B5%B0%E6%9F%A5)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。

工作台输出中的 `local/error-feedback` 是本单元的工程分支标签，不是新增的正式 Knowledge ID，也没有加入全局索引。

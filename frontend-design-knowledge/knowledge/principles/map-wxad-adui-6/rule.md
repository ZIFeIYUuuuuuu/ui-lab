# 用一致动作为同义状态编码

一致的是含义，不是同一条曲线。

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 先给状态分组

两个同类设置入口如果一个淡入、另一个大幅弹跳，用户需要重新学习；但把普通选中和错误全都做成同一种弹跳，也会丢掉语义。

## 把角色表落实到不同组件

按 disclosure、selection、error 三种角色组织参数。同类设置面板共享开合动作，Tabs 使用轻量选中反馈，错误保留文字、边线与短横向反馈。不同角色可以共享某些参数，但不强制相同曲线和时长。

对应 Example `principle/map-wxad-adui-6/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `knowledge/principles/map-wxad-adui-6/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## 退出与反向也属于运动语言

semanticMotion 是可读的角色表。开合存在真实显示/隐藏状态，退出完成后才移除可见内容；再次打开取消旧退出，避免动画末尾误隐藏。选中切换不改变错误状态，表单提交实际检查本地输入。reduced-motion 保留状态、文案和可见层级，跳过动画。

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## 全组件同一弹跳的反例

反例对同一组操作统一套 1000ms 的旋转、缩放和回弹。文字仍能说明错误，但运动本身无法区分普通选中与校验提醒，还增加了重复操作的视觉负担。

对应 Example `principle/map-wxad-adui-6/avoid`：[真实反例](examples/avoid/index.html)，路径 `knowledge/principles/map-wxad-adui-6/examples/avoid/index.html`。对照 Example `principle/map-wxad-adui-6/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

disclosure 180ms ease-out 类曲线，selection 140ms，error 180ms ±5px，均为本地值。MUST 将错误保持为可读状态；SHOULD 复用同义角色；MAY 在不同尺寸或频率下调整时长。

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `knowledge/principles/map-wxad-adui-6/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `principle/map-wxad-adui-6/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `principle/map-wxad-adui-6/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

两个面板分别开合并快速反向，核对相同参数；切 Tabs，再提交空标题，比较选中与错误反馈；输入标题再次检查，确认错误清理。减少动态下重做全部状态路径。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

语义角色是工程整理，不是源文章的完整组件规范。对距离、对象尺寸和频率仍应重新取舍；不能复制这三个数字后就认为跨组件一致性已经成立。

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源



- [Aragakey. · 2. 核心特质](https://wxad.design/abc/adui#2-%E6%A0%B8%E5%BF%83%E7%89%B9%E8%B4%A8)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。

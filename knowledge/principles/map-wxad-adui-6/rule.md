# 用一致动作为同义状态编码

> 原始证据 ORIGINAL_PRACTICE；规则审核 pending。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## 当前可操作示例

展开或折叠两组设置，检查两个同义动作的成品展开反馈。 第二组单独禁用过渡，同义展开在相邻区域表现不同。

以下为原规则的设计说明与早期示例记录。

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

## 本地参数与边界

disclosure 180ms ease-out 类曲线，selection 140ms，error 180ms ±5px，均为本地值。MUST 将错误保持为可读状态；SHOULD 复用同义角色；MAY 在不同尺寸或频率下调整时长。

## 按真实路径验收

两个面板分别开合并快速反向，核对相同参数；切 Tabs，再提交空标题，比较选中与错误反馈；输入标题再次检查，确认错误清理。减少动态下重做全部状态路径。

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

语义角色是工程整理，不是源文章的完整组件规范。对距离、对象尺寸和频率仍应重新取舍；不能复制这三个数字后就认为跨组件一致性已经成立。

## 原始关联与可追溯来源



- [Aragakey. · 2. 核心特质](https://wxad.design/abc/adui#2-%E6%A0%B8%E5%BF%83%E7%89%B9%E8%B4%A8)；原始核验方式 `article`。

完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。

## V3 复验

用打开、取消和错误判断同义状态时长的边界。

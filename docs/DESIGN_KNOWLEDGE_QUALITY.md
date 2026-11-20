# P2-2.6 设计知识质量审计

审计基线为 `5a923f8`，公开来源核验日期为 2026-11-20。以采集器重新读取的正文、作者署名、目录、章节和固定 Demo 位置为证据。正文用于当次核对，提交内容为定位、哈希和原创笔记。五题分开记录作者做法、工程推导与验收边界。默认数据仍需人工复核。 [知识快照](../knowledge/sources/design-knowledge.json) · [采集入口](DESIGN_KNOWLEDGE.md)

## 覆盖率、遗漏与内容类型

| 来源范围 | 本次核验 | 正文、定位及缺口 |
| --- | --- | --- |
| [设计垂点公开文章目录](https://wxad.design/abc/) | 30 个正文入口全部解析 | 372 个位置均与采集记录匹配。30 篇都有可读正文，目录内没有遗漏。 |
| [Emil 主页文章区](https://emilkowal.ski/) | 7 个入口全部解析 | 54 个位置均与采集记录匹配。主页之外另确认 7 个不在快照里的公开写作页面。 |
| [Refactoring UI 作者文章](https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886) | 1 条引用记录 | 发布正文入口返回 HTTP 403。保留公开索引可核对的第 1、7 节标题和作者署名，定位粒度为文章 URL 加节号。 |
| [Codrops 原文](https://tympanus.net/codrops/2021/02/17/ideas-for-css-button-hover-animations/) | 1 条引用记录 | 正文和专题入口返回 HTTP 403，核验了发布者 Demo 固定提交的 2 处 CSS 行号。 [Demo 代码](https://github.com/codrops/ButtonHoverStyles/blob/3976fa1b65dced5d330db43c51081787c3e7b46e/css/base.css) |

37 篇正文共有 426 个位置，其中 348 个有发布者提供的标题锚点，78 个通过文章 URL、标题和章节哈希定位。加上 2 处公开索引标题与 2 处固定 Demo 行号，共核对 430 个位置。知识条目中的 64 处引用均通过作者、文章 ID、标题、定位、核验方式、章节哈希和证据级别校验。五题使用其中 24 处正文位置进行独立检查，匹配结果为 24/24。没有发现只存标题却标为已解析的文章。

对照正文用途，诸如微信广告官网和周年项目记录属于**项目复盘**，可以作为具体情景证据；惯性滚动模拟、SVG Liquid Glass 和 Emil 的 Clip Path 属于**技术教程**，参数和依赖有范围；Functional Motion 的功能、结构与产品表达属于**设计原则**，同一篇里的组件例子仍是具体实践。发芽、跳跃、Drawer 属于**组件与交互案例**，同父级与固定剂量取自相应实现。作者观点、教程与复盘共用文章索引，知识提取按章节和证据类型入库。目录中的 [Crafts](https://wxad.design/abc/crafts) 是作品入口，[流畅界面配套站点](https://wxad.design/making-fluid-interfaces/) 返回应用壳，文章正文则已收录。两个站点的 `/sitemap.xml` 均返回 404，本次覆盖率以可见目录和已逐一确认的候选为范围。

### 确认存在但尚未收录

| Emil 官方页面 | 正文状态 | 适用性判断 |
| --- | --- | --- |
| [Friction as a Feature](https://emilkowal.ski/ui/friction-as-a-feature) | 可公开访问，解析 1 节 | 可补充制作成本下降后如何主动验证 A/B，适合判断与迭代。 |
| [Building an animation course](https://emilkowal.ski/ui/building-an-animation-course) | 可公开访问，解析 8 节 | 可补充动效对照演示与练习设计。付费课程内容独立处理。 |
| [Train Your Judgement](https://emilkowal.ski/ui/train-your-judgement) | 可公开访问，解析 13 节 | 可补充从尺寸、频率与意图解释参数判断。 |
| [Good vs Great Animations](https://emilkowal.ski/ui/good-vs-great-animations) | 可公开访问，解析 7 节 | 适合补充原点、缓动与弹簧的上下文。 |
| [Great Animations](https://emilkowal.ski/ui/great-animations) | 可公开访问，解析 16 节 | 适合补充目的、频率与帧率的权衡。入库前可对比与其他动画文章的重叠。 |
| [How I built my course platform](https://emilkowal.ski/ui/how-i-built-my-course-platform) | 可公开访问，解析 14 节 | 主要是课程平台工程复盘，与五题直接关系较弱。 |
| [Animating in Public](https://emilkowal.ski/ui/animating-in-public) | 可公开访问，解析 1 节 | 主要是公开创作经历，与五题直接关系较弱。 |

[You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations) 已收录，正文 5 节，其中使用频率章节直接支持 T5 与 Dialog 配方。文章快照仍为 39 条，本轮增补针对已收录的证据。

## 深度理解测试

### T1 · HoverFill 跨组件应用

| 检查项 | 结果 |
| --- | --- |
| 作者原始观点 | Aragakey 用共享反馈让相邻控件读起来像一组；按同父 DOM 节点隐式分组是减轻使用负担的选择，作者也承认会带来风险。 |
| 解决的问题 | 连续掠过一组同级控件时，多份底色各自进出会割裂反馈，视觉上也可能叠层。 |
| 设计机制 | 初次进入根据指针来向轻微改变缩放和中心偏移。进入同组相邻项时让同一底色过渡到新目标，保留一次连续状态。 |
| 实现细节 | Button 使用较轻弱的方向反馈；Input 将其用作可悬停外观；Card 的物理尺寸更大，示例的 0.92 起始比例会偏显眼。Tabs 共享的是选中指示器，常态字和高亮字用裁切遮罩随指示器一起移动，垂直案例对应实际滚动方向。 |
| Design Rationale | 背景连续性表达组内归属，方向感帮助识别当前目标；反馈强度随控件尺寸和任务频率调整。 |
| Trade-offs | 同父级规则简单但可能误组。跨行、异高、大间距与滚动后需要重新测量。聚焦、选择、按下状态仍需要自己的表达。 |
| Applicability | 适用于相邻、等价且往返频繁的轻量目标。跨风险操作、跨表单语义、独立卡片及无 hover 设备宜用清晰的静态状态。 |
| 原始文章链接 | [一类叫作“跳跃”的 UI 动效](https://wxad.design/abc/springen) |
| 原文定位 | [主机制](https://wxad.design/abc/springen#悬浮填充-hoverfill) · [轻量按钮](https://wxad.design/abc/springen#作为轻量按钮) · [输入框](https://wxad.design/abc/springen#作为轻量输入框) · [卡片](https://wxad.design/abc/springen#作为轻量卡片) · [共享背景](https://wxad.design/abc/springen#共享背景) · [Tabs](https://wxad.design/abc/springen#标签页-tabs) · [共享的用途](https://wxad.design/abc/springen#工具提示-tooltip) |
| AI 推导部分 | 组内实现一个非交互装饰层，读目标几何后重定向；出组清理。Input 维持原生文本与焦点行为。Tabs 单独区分 hover 和 selected，指示器由键盘或点击激活驱动。显式分组和跨行回退是工程选项。 |

### T2 · Popover 空间适应

| 检查项 | 结果 |
| --- | --- |
| 作者原始观点 | Aragakey 将弹层挂到外层绕开滚动裁切，同时监听锚点的可滚动祖先，滚动后重算位置。 |
| 解决的问题 | Portal 让浮层可见，却切断了它自然随原子树滚动的位置关系。长内容还会溢出当前可用空间。 |
| 设计机制 | 参考屏幕或父容器边界；主轴一侧不足则尝试翻到对侧，沿横向轴侧移保持可见。箭头根据新位置修正。 |
| 实现细节 | 滚动时重算锚点位置和可用高度。长名单动态限高，日期选择器示例还展示双侧不足时居中。具体中间件顺序根据 `flip` 的优先策略选择。 |
| Design Rationale | 入口附近优先保持空间对应，使长内容在合法边界内仍可操作。 |
| Trade-offs | 边界变动会带来翻面、箭头偏移和内部滚动。观察器需要卸载；极窄空间应有稳定回退。 |
| Applicability | 日期选择、短表单和长名单适合锚定。必须占据较大空间或需要长流程时，优先考虑独立承载层。菜单与 Popover 可复用几何算法，焦点模型由内容决定。 |
| 原始文章链接 | [一类叫作“发芽”的 UI 组件](https://wxad.design/abc/spross) |
| 原文定位 | [滚动跟随](https://wxad.design/abc/spross#自动内滚动跟随) · [翻转与偏移](https://wxad.design/abc/spross#自动翻转与偏移) · [自适应高度](https://wxad.design/abc/spross#自适应高度) |
| AI 推导部分 | 打开时启动位置更新，关闭时清理。缩放、视口和内容尺寸变化也要重算；根据可用高度约束内滚。为可交互内容提供可聚焦触发器、Escape、焦点策略和可访问关系。命令型 Dropdown 按菜单按钮模式处理方向键，日期选择遵循适合日期控件的语义。 [Floating UI autoUpdate](https://floating-ui.com/docs/autoUpdate) · [Floating UI size](https://floating-ui.com/docs/size) · [W3C 菜单按钮](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) |

### T3 · Toast 工程实现

| 检查项 | 结果 |
| --- | --- |
| 作者原始观点 | Emil 在 Sonner 使用可中断的 CSS transition，在已有 Toast 还未进场完毕时可更新目标位置。文章用首次渲染后的状态切换说明从容器下方入场，并把 `@starting-style` 列为简化方向。 |
| 解决的问题 | 连续通知让位置不断变化，固定关键帧目标易跳变；堆叠可能挡内容；指针离开元素和切后台都可能让操作或消息中途消失。 |
| 设计机制 | 收拢时按索引与间隙定纵向偏移，并以每级 0.05 的示例比例缩小，同前景项高度解决异高露出不齐。Hover 展开时，后续每项的偏移累加前序实测高度与间隙。 |
| 实现细节 | Sonner 示例下滑时更新纵向位移，惯性可让较短拖动完成关闭。Pointer Capture 把后续事件留在原 Toast，即使指针已经拖出；伪元素连接堆叠间隙。本文案例默认 4 秒，hover 和 `document.hidden` 时暂停，通过 `visibilitychange` 感知前后台。 |
| Design Rationale | 动效和计时都应该适应用户与队列的实际状态，保证反馈能看到也能被中断。 |
| Trade-offs | 堆叠节省屏幕但遮住部分内容。Transition 适合变化目标；复杂编排仍可采用可更新目标的动画控制器，但需要管理更多状态。 |
| Applicability | 保存、提交等短时反馈适合堆叠。阻塞错误和关键决定需要持续可读的内容区或确认流程。 |
| 原始文章链接 | [Building a toast component](https://emilkowal.ski/ui/building-a-toast-component) |
| 原文定位 | [Animations](https://emilkowal.ski/ui/building-a-toast-component#animations) · [Stacking](https://emilkowal.ski/ui/building-a-toast-component#stacking-toasts) · [Swiping](https://emilkowal.ski/ui/building-a-toast-component#swiping) · [Expanding](https://emilkowal.ski/ui/building-a-toast-component#expanding-toasts) · [计时与捕获](https://emilkowal.ski/ui/building-a-toast-component#the-big-little-details) |
| AI 推导部分 | 将入队、挂载、存续、暂停、待离场和移除作为生命周期；前台恢复时继续剩余时间。指针取消或释放时清理，键盘和触屏提供查看与关闭路径。复验同时到达、不同高度、后台切换与拖离元素；这套状态机和验收方式属于 UI Lab 的工程设计。 |

### T4 · Drawer 滚动、拖拽与 Momentum

| 检查项 | 结果 |
| --- | --- |
| 作者原始观点 | Emil 倾向移动端原生 Sheet 手感，着重滚动仲裁、拖动性能和焦点原语。Aragakey 先按承载内容与层级选 Drawer，用内页位移表达表单前进和返回，另外以边界、释放动量和方向讨论手势分支。 |
| 解决的问题 | 同一次下拉既可能是内容滚动，也可能是关层。多步内容的切换还必须交代方向和保持任务上下文。 |
| 设计机制 | Vaul 的 `shouldDrag` 先判定内部滚到顶，再留出文中的约 100 ms 冷却来避免惯性冲顶误关。停靠点通常就近吸附，快速甩动可越过停靠点或关闭。设计垂点的多步例子把外层高度与内层横向位移配合起来。 |
| 实现细节 | Emil 对越过上限的拖动做阻尼，示例在长列表改为直接更新面板 `transform`，避开高频继承变量带来的子树样式开销；可选背景包装层随拖动进度变换比例和圆角。Aragakey 把遮罩、缩小原页面或给桌面面板留边视作强调独立子页层级的不同选择。 |
| Design Rationale | 内容先滚、面板后动，减少意外流失；保持输入过程和桌面背景的关系，有助于用户理解自己处于哪一步。 |
| Trade-offs | 冷却降低误触也延迟紧接滚动的刻意拖拽。背景缩放提高层级感却需要容器协调，并增加动效成本。虚拟键盘会影响可用视口和手势边界。 |
| Applicability | 适合移动端需保留上下文的短子流程或分档浏览。高风险未保存表单、主要操作依赖垂直手势，以及可用简单选择器解决的任务，拖拽关闭应受限或省去。 |
| 原始文章链接 | [Emil 的 Drawer](https://emilkowal.ski/ui/building-a-drawer-component) · [Aragakey 的 Drawer](https://wxad.design/abc/drawer) |
| 原文定位 | Emil [Scrolling](https://emilkowal.ski/ui/building-a-drawer-component#scrolling)、[Drag gesture](https://emilkowal.ski/ui/building-a-drawer-component#drag-gesture)、[Background animation](https://emilkowal.ski/ui/building-a-drawer-component#background-animation)、[Snap points](https://emilkowal.ski/ui/building-a-drawer-component#snap-points)、[Inputs](https://emilkowal.ski/ui/building-a-drawer-component#inputs)；Aragakey [桌面端层级](https://wxad.design/abc/drawer#桌面端-drawer)、[连接](https://wxad.design/abc/drawer#连接)、[滑动交互](https://wxad.design/abc/drawer#滑动交互)。 |
| AI 推导部分 | 将关闭策略设为可配置的位移比例与朝关闭方向的释放速度，低于阈值复位。两篇文章均未给出适用于该配方的固定关闭距离或速度数值，记录为待实测。拖动、按钮和 Escape 共享未保存保护；在真实移动设备上测嵌套滚动、软键盘、长列表和减弱动效。 |

### T5 · 把审美判断写进 Agent Skill

| 检查项 | 结果 |
| --- | --- |
| 作者原始观点 | Emil 先能解释为何观感成立，再把判断写成按意图和状态分支的规则；Aragakey 用共享词汇、使用情境、实际案例与预览走查补足命令的上下文。 |
| 解决的问题 | 模糊的“流畅一点”难以执行；只保存时长和比例也无法判断何时应用、退回静态或换另一规则。 |
| 设计机制 | 用规则连接目标、触发与结果，再按进入/离开、页面内位移和 hover 等分支给缓动，分别示范 ease-out、ease-in-out 和 ease。设计垂点用可植入真实页面的预览和元素锚点把反馈带回具体实现。 |
| 实现细节 | Emil 的示例把普通按压反馈起点写为 `scale(0.97)`，把弹出出现写为从接近原尺寸的 `0.95` 起步；目的分别是触感和保留形状线索。高频启动器可即时呈现。设计垂点区分供 Agent 使用的 Design.md/Rules 与设计师在页面上的校准和讨论。 |
| Design Rationale | 先找变化要向用户传达什么、会触发多频繁，再评估视觉参数。这样 Agent 在组件类型变化时仍能解释决策。 |
| Trade-offs | 决策树降低瞎猜，过度固定参数则会让大型面板、高频工具或无障碍场景变得机械；全局渲染提示也可能浪费资源。 |
| Applicability | 适合有可观测结果、可对照用例的交互设计。缺少任务目标或反例时，先形成对照和评审标准。 |
| 原始文章链接 | [Agents with Taste](https://emilkowal.ski/ui/agents-with-taste) · [面向 Agent，也面向设计师](https://wxad.design/abc/facing-agents-and-designers) · [You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations) |
| 原文定位 | [Transferring taste](https://emilkowal.ski/ui/agents-with-taste#transferring-taste) · [动画词汇表](https://wxad.design/abc/facing-agents-and-designers#动画词汇表) · [讨论与走查](https://wxad.design/abc/facing-agents-and-designers#讨论与走查) · [设计语言的维护](https://wxad.design/abc/facing-agents-and-designers#设计语言的维护) · [Frequency of use](https://emilkowal.ski/ui/you-dont-need-animations#frequency-of-use) |
| AI 推导部分 | Skill 条目写明任务、触发、状态、范围、参数理由、反例与验收。以低频按钮按压和高频快捷面板作正反对照，录制连续操作与中断，检查焦点和减弱动效。把评审意见连同元素、版本和复现条件回写规则，并保留反例用于下次回归。 |

## 评分明细

评分按五维独立给出。5 表示有直接证据并覆盖本题关键分支；4 表示有证据或可执行边界，仍需组件实测或有明确未验证参数；3 表示存在会影响迁移的已知缺项；2 仅有局部解释；1 仅有术语或标题；0 缺少可追溯证据。来源与归属分为本次正文核验结论，技术分对应证据和静态验证，适用性分明确留出实际项目验证。

| 题目 | Source Accuracy | Concept Understanding | Technical Accuracy | Applicability | Attribution | 合计 |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | **5**，5 处正文匹配且含 Tabs 节 | **5**，区分同父反馈层和选中指示器 | **4**，方向、缩放与遮罩可定位，跨行重定位待实测 | **4**，限定同级、同组、尺寸与输入方式，移动端效果待实测 | **5**，原示例和 UI Lab 的分组、焦点方案分开 | 23/25 |
| T2 | **5**，滚动、碰撞、高度 3 节核查 | **5**，分开处理裁切、坐标同步与边界可见性 | **4**，机制及文档可核对，极窄双侧不足的实际回退待试 | **4**，长名单与菜单键盘模型写清，未跑读屏 | **5**，发布者业务例子和 Floating UI、APG 工程补充分开 | 23/25 |
| T3 | **5**，5 节同时覆盖队列、拖动与后台计时 | **5**，把反馈可见性与可中断动画放进同一生命周期 | **4**，偏移、捕获与计时证据齐全，状态机和多输入取消待实现验证 | **4**，明确瞬态反馈与阻塞错误边界，辅助技术表现待试 | **5**，Sonner 文中示例参数、候选 API 和工程推导清楚 | 23/25 |
| T4 | **5**，分别核验两位作者的 6 个核心位置 | **5**，区分内容层级与移动工程，滚动仲裁与释放独立 | **4**，能解释冷却、距离、动量、焦点和背景，关闭阈值留作实测 | **4**，区分桌面悬浮、移动长滚动和未保存流程，设备未实跑 | **5**，100 ms、层级选择和项目阈值分别注明来源 | 23/25 |
| T5 | **5**，例子、走查、规则维护和高频反例均有正文 | **5**，用目的与观感原因约束参数 | **4**，分支、正反例、回归步骤可执行，未运行独立 Skill 代理 | **4**，限定团队基线、频次和项目条件，反馈回路待在产品中跑通 | **5**，作者规则和建议的验收模板分开 | 23/25 |

## Design Recipe 复核前后

| 配方 | 修订前 | 修订后 |
| --- | --- | --- |
| Button | 将共享 HoverFill 与 Codrops 单按钮伪元素并列，容易把两种反馈当成可以互换。 | 移除伪元素 Demo 的配方依赖。先建立静态主次，再给同级次要组独立的共享层。排除危险操作与跨组场景。 |
| Card | 只有分层与减弱缩放，输入与布局约束欠清晰。 | 记录视觉层稳定的理由；限定主入口、等价卡片、跨行/异高回退和嵌套动作焦点。保留真实的 shadcn/ui Card 示例关联。 |
| Drawer | 到顶即交接，桌面浮层与移动手势的依据写得过于合并。 | 将 Vaul 冷却、滚动仲裁与 Aragakey 的形态和流程位移分列。加入释放阈值待测、键盘、未保存保护。真实具体示例指向 Radix Dialog 原语，Drawer 类型仍使用通用引用。 |
| Dialog | 变换原点默认都从控件边界算，低频/高频与危险焦点规则边界不够明确。 | 区分可见指针锚点、键盘中心和无锚点回退。原文 0.8 保留为实例，减少动效与高频入口采用即时模式。语义和焦点独立于动画。 [W3C 模态对话框](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) |

新增 **9 个 Design Rationale、9 个 Trade-offs、9 个 Applicability**，覆盖五项主题与四份配方。新增自适应 Popover 模式和可执行设计判断原则，知识总数为 19，关联总数仍为 43。每个分析维度继承该条目的原文引用并标为 `PRINCIPLE_DERIVED`。旧记录的 `analysis` 可缺省，已有方案 ID、来源字段和 Registry 引用继续可读取。维度推导、配方与字段层的附加约束不能声明为作者原话。修订过的知识由版本哈希触发复核，未获人工批准或缺失有效来源时查询显示 `PENDING_REVIEW`。

## 复验命令

```sh
pnpm typecheck
pnpm test
UI_LAB_LIVE_KNOWLEDGE=1 pnpm test tests/unit/design-knowledge-quality.test.ts
UI_LAB_LIVE_REGISTRY=1 pnpm test tests/unit/component-registry.test.ts
pnpm --filter @ui-lab/design-knowledge knowledge get recipe/filter-drawer
```

# 156 条知识审计

以阶段基线和随条保存的来源记录为依据。156 条完整记录、ID、证据等级、审核状态及来源与原始快照一致。398 条原始关系逐项一致。逐条观察指明知识可验证的独立行为及应保留的边界。动态证据由浏览器工作流补充。

| 序号 | Knowledge ID | 来源数 | 组件入口 | 优先核查的任务 |
| ---: | --- | ---: | --- | --- |
| 1 | `principle/action-hierarchy` | 2 | 本地组件 | 按编辑阶段区分主命令，并验证危险动作在确认阶段才获得主权重。 |
| 2 | `principle/functional-motion` | 1 | 本地组件 | 让动效分别解释状态、位移或优先级，明确无此需要时的默认反馈。 |
| 3 | `principle/frequent-actions` | 1 | 本地组件 | 快频重开搜索测首次可输入时间，不用动画长度替代输入延迟。 |
| 4 | `principle/calibrate-design-language` | 1 | 本地组件 | 校准颜色和间距前先用窄屏长文案验证设计语言的适应范围。 |
| 5 | `pattern/floating-drawer` | 1 | 本地组件 | 区分右侧悬浮表面、遮罩、关闭回退和可触边界。 |
| 6 | `pattern/stacked-toast` | 5 | 本地组件 | 用连续入队和撤销检验堆叠，额外区分后台计时覆盖。 |
| 7 | `interaction/hover-fill` | 5 | 本地组件 | 同一按钮组跟随一块填充，离组和键盘焦点另有行为。 |
| 8 | `interaction/drawer-dismiss` | 7 | 本地组件 | 把内容滚动、把手拖拽和边界交接放在同一长内容场景。 |
| 9 | `interaction/dialog-click-origin` | 1 | 本地组件 | 多处触发确认层时以触发元素中心为参考，补翻转和布局变化。 |
| 10 | `interaction/css-hover-fill` | 1 | 本地组件 | 检查伪元素侵占文字层、焦点状态和离开时清理。 |
| 11 | `technique/dialog-primitive-focus` | 1 | 本地组件 | 用 Tab 循环、Escape 和关闭后焦点归还证明 Primitive 的价值。 |
| 12 | `technique/direct-drawer-transform` | 1 | 本地组件 | 用大量后代与独立运动层比较高频更新范围。 |
| 13 | `technique/css-clip-path` | 1 | 本地组件 | 显式覆盖顶点数量不匹配和减少动态的回退。 |
| 14 | `pattern/adaptive-popover` | 3 | 本地组件 | 沿四边移动浮层，检查避让后的方向、箭头和焦点。 |
| 15 | `principle/executable-design-judgment` | 3 | 本地组件 | 把判断条件对到实际组件变化；保留触发事件、对象和原因。 |
| 16 | `principle/map-wxad-2023-5` | 1 | 本地组件 | 拿真实响应式内容挑战视觉还原，给出尺寸与层级的取舍。 |
| 17 | `principle/map-wxad-adui-6` | 1 | 本地组件 | 用打开、取消和错误判断同义状态时长的边界。 |
| 18 | `pattern/map-wxad-bm-3` | 1 | Rotor.jsx | 保留单变量试验，让释放速度之外的参数保持一致。 |
| 19 | `principle/map-wxad-carousel-3` | 1 | Rotor.jsx | 以实际释放速度和采样角度验证速度与惯性距离，而非固定轨迹。 |
| 20 | `interaction/map-wxad-carousel-5` | 1 | Rotor.jsx | 跟踪过冲与落点，验证频繁使用时降低回弹的理由。 |
| 21 | `technique/map-wxad-circular-text-3` | 1 | 本地组件 | 展示比例字和字体变化，不用均分效果替代真实字宽。 |
| 22 | `principle/map-wxad-conic-gradient-6` | 1 | 本地组件 | 用连续相位验证切页加速，补观察速度回落和减少动态。 |
| 23 | `principle/map-wxad-deng-4` | 1 | 本地组件 | 交付真实改稿以及两种宽度下的边界验收，独立记录观察。 |
| 24 | `principle/map-wxad-designing-depth-10` | 1 | map-wxad-designing-depth-10.jsx | 比较同组元素结束时间跨度，避免把错落做成串行等待。 |
| 25 | `pattern/map-wxad-drawer-6` | 1 | Demo.jsx | 与停点模式共用拖拽原语，独立覆盖正文滚动、反向和取消分支。 |
| 26 | `principle/map-wxad-facing-agents-and-designers-6` | 1 | map-wxad-facing-agents-and-designers-6.jsx | 重排后保留选择位置，并把稳定锚点与状态写入批注。 |
| 27 | `principle/map-wxad-figma-make-5` | 1 | 本地组件 | 改变目标选择后提交修改，验证其他对象保持原样。 |
| 28 | `principle/map-wxad-font-family-8` | 1 | map-wxad-font-family-8.jsx | 切换宿主环境观察继承关系；字体选型另检字号与字形。 |
| 29 | `pattern/map-wxad-functional-motion-4` | 1 | 本地组件 | 两个可访问名称始终存在，合并的只是提示；记录距离阈值和解除滞后。 |
| 30 | `principle/map-wxad-functional-motion-6` | 1 | 本地组件 | 指出退出透明度与布局占位的先后，并检查连续增删。 |
| 31 | `principle/map-wxad-functional-motion-3` | 1 | 本地组件 | 切换一级导航只更新浮层内部，焦点和 Esc 仍有明确归属。 |
| 32 | `interaction/map-wxad-functional-motion-5` | 1 | map-wxad-functional-motion-5.jsx | 取消手势只结束预反馈，真实 commit 以激活事件为界。 |
| 33 | `principle/map-wxad-generative-6` | 1 | 本地组件 | 种子重放时结果一致，变量范围受控。 |
| 34 | `technique/map-wxad-interactive-design-in-ai-13` | 1 | 本地组件 | 慢放要看到状态承接失败的位置，明确捕获输入时间与实际样式。 |
| 35 | `interaction/map-wxad-likes-3` | 1 | map-wxad-functional-motion-5.jsx | 粒子的成功路径应跟随确认计数，辨析取消与失败时没有粒子。 |
| 36 | `principle/map-wxad-making-fluid-interfaces-3` | 1 | map-wxad-interactive-design-in-ai-13.jsx | 过渡中尝试另一个有效操作，不能只证明原按钮能反向。 |
| 37 | `principle/map-wxad-making-fun-interfaces-4` | 1 | 本地组件 | 确认页的主要下一步应最明显；投票结果依旧可辨。 |
| 38 | `principle/map-wxad-quality-of-ui-4` | 1 | Demo.jsx | 同一手法要覆盖共享组和例外组，并明确何时选普通 hover。 |
| 39 | `technique/map-wxad-scroll-mock-6` | 1 | 本地组件 | 验证低频更新下积累时间、惯性终止、滚动边界和打断。 |
| 40 | `principle/map-wxad-shadcn-3` | 1 | 本地组件 | 从改真实组件出发比较依赖原语与自有源码的维护任务。 |
| 41 | `principle/map-wxad-small-p-3` | 1 | map-wxad-facing-agents-and-designers-6.jsx | 高亮跟随对象身份；对话的视觉指向与可读描述一同迁移。 |
| 42 | `pattern/map-wxad-springen-6` | 1 | Demo.jsx | 比较组内跟随与组外焦点，保持唯一背景层。 |
| 43 | `pattern/map-wxad-springen-16` | 1 | map-wxad-functional-motion-3.jsx | 验证共用提示层和短宽限两件事，明确 Escape 清理。 |
| 44 | `principle/map-wxad-springen2-4` | 1 | 本地组件 | 展开后容器边距、边界和正文状态需要同时可读。 |
| 45 | `principle/map-wxad-spross-4` | 1 | Demo.jsx | 聚焦边缘场景及容器溢出，别继承位置正确但原点错的假设。 |
| 46 | `technique/map-wxad-svg-liquid-glass-5` | 1 | 本地组件 | 切换不支持或低预算路径，验证静态可读性且保留信息。 |
| 47 | `principle/map-wxad-trail-3` | 1 | map-wxad-trail-3.jsx | 检查跟手点和拖尾端的不同响应与离开回收。 |
| 48 | `principle/map-wxad-wxad-21` | 1 | map-wxad-wxad-21.jsx | 共享图像身份需要一致裁切、边界和焦点归位。 |
| 49 | `technique/map-wxad-wxad11-5` | 1 | 本地组件 | 证明轨道合并对应列索引，并报告变换数量与读序。 |
| 50 | `principle/map-wxad-wxad12-3` | 1 | map-wxad-wxad-21.jsx | 放大后的同一对象仍能用原操作缩回，测试快速反向。 |
| 51 | `principle/map-emil-you-dont-need-animations-3` | 1 | Demo.jsx | 观察开关重入的导航反馈；与高频入口原则建立关系，勿复制同一任务。 |
| 52 | `principle/map-emil-agents-with-taste-2` | 1 | map-emil-agents-with-taste-2.jsx | 走查记录需点出当前实现中可观察的一项差异。 |
| 53 | `pattern/map-emil-building-a-toast-component-4` | 1 | 本地组件 | 比较堆叠与展开索引，测试关闭中间项时的后继位置。 |
| 54 | `principle/map-emil-developing-taste-3` | 1 | map-emil-agents-with-taste-2.jsx | 给出可复验因果、替代解释与例外，而不是只提交观察文本。 |
| 55 | `technique/map-emil-the-magic-of-clip-path-4` | 1 | 本地组件 | 两图先共用坐标和比例，滑块只改变可见裁切。 |
| 56 | `interaction/map-emil-7-practical-animation-tips-4` | 1 | map-wxad-functional-motion-3.jsx | 首入和后续等待时间必须实测，和共享提示容器的职责区分。 |
| 57 | `interaction/map-emil-7-practical-animation-tips-2` | 1 | map-wxad-functional-motion-5.jsx | 为业务失败提供反馈路径，不能把本地投票开关等同真实提交。 |
| 58 | `principle/map-emil-7-practical-animation-tips-7` | 1 | Demo.jsx | 通过任务类型、频率和对象条件比较动作时间。 |
| 59 | `technique/map-emil-building-a-drawer-component-4` | 1 | Demo.jsx | 验证 drag 更新不随列表节点数增长，和具体 transform 写入案例互链。 |
| 60 | `pattern/map-emil-building-a-drawer-component-10` | 1 | Demo.jsx | 验证有序停点可重复到达，触屏把手与键盘入口同等可用。 |
| 61 | `principle/map-emil-good-vs-great-animations-2` | 1 | 本地组件 | 原点以实际落点计算，测试两侧和边缘翻转。 |
| 62 | `principle/map-emil-good-vs-great-animations-3` | 1 | 本地组件 | 固定距离时长只换曲线，比较开始时间和到位感。 |
| 63 | `principle/map-emil-good-vs-great-animations-5` | 1 | map-wxad-trail-3.jsx | 可独立调整弹簧阻尼，确认装饰层不阻滞真实指针。 |
| 64 | `technique/map-emil-great-animations-7` | 1 | map-wxad-interactive-design-in-ai-13.jsx | 用极短间隔反向并测实际位置跳动，不仅验证终态。 |
| 65 | `technique/map-emil-great-animations-6` | 1 | map-wxad-scroll-mock-6.jsx | 记录实际 rAF 和 Long Tasks，区分热身与稳定区间。 |
| 66 | `principle/map-emil-train-your-judgement-9` | 1 | map-emil-agents-with-taste-2.jsx | 快速往返一次只能做现场发现，配相同输入节奏与直接可见的差异。 |
| 67 | `recipe/toolbar-button` | 7 | 本地组件 | 在窄工具栏上保持主命令独立且稳定，边界内才出现共用底层。 |
| 68 | `recipe/compact-action-card` | 7 | compact-action-card.jsx | 可操作卡片要能键盘归档且保留上下文，宽度配方单独处理排版边界。 |
| 69 | `recipe/filter-drawer` | 10 | 本地组件 | 筛选草稿、应用和取消要产生可核验结果，关闭后回原列表。 |
| 70 | `recipe/contextual-dialog` | 6 | 本地组件 | 确认不同条目应显示正确对象，取消回原触发处。 |
| 71 | `principle/book-feature-first` | 2 | book-feature-first.jsx | 先完整走通提交的真实任务，再补外围控制；不要把首页空态等同项目切入。 |
| 72 | `principle/book-defer-detail` | 2 | book-defer-detail.jsx | 低保真阶段需要验证结构选择，单纯减弱色彩不足。 |
| 73 | `principle/book-build-iterate` | 2 | 本地组件 | 用真实输入触发预约冲突后保持刚填写内容和修正路径。 |
| 74 | `principle/book-personality` | 2 | book-defer-detail.jsx | 比较一套连贯的个性信号，允许替换一种显著影响整体语境。 |
| 75 | `principle/book-limit-choices` | 2 | 本地组件 | 限定少量阶梯能力，同时演示两个不同区域应用同组 token。 |
| 76 | `principle/book-importance` | 3 | book-importance.jsx | 显著性随任务对象改变，别只复用删除确认状态。 |
| 77 | `principle/book-size-weight` | 2 | book-importance.jsx | 分开大小、粗细与对比三个因素做可控制实验。 |
| 78 | `principle/book-colored-bg` | 2 | book-colored-bg.jsx | 次级文字受底色影响，需要同时读数和体验实际表面。 |
| 79 | `principle/book-deemphasis` | 2 | book-importance.jsx | 先降低竞争元素的重量，再观察主内容是否被突出。 |
| 80 | `principle/book-labels` | 2 | 本地组件 | 用真实列表数据判断哪些标签能省略、哪些上下文必须补回。 |
| 81 | `principle/book-semantic-structure` | 2 | 本地组件 | 独立切换语义和形态，验证视觉字号不改变标题层级。 |
| 82 | `principle/book-weight-contrast` | 2 | 本地组件 | 改变图标块面积验证视觉重量，读数之外需要实际观察。 |
| 83 | `principle/book-action-semantics` | 2 | book-importance.jsx | 风险、频率和阶段共同决定按钮外观，更换任务时重算主动作。 |
| 84 | `principle/book-start-spacious` | 2 | book-start-spacious.jsx | 在密度拉高前先观察实际内容与命中区域。 |
| 85 | `principle/book-spacing-scale` | 2 | book-start-spacious.jsx | 暴露阶梯 token 的具体距离比例和变化，不复用仅切密度的案例。 |
| 86 | `principle/book-fit-content` | 2 | book-fit-content.jsx | 长内容须限宽，短内容不必占满，单独测试增长和断字。 |
| 87 | `principle/book-grid-width` | 2 | book-fit-content.jsx | 区分固定、限宽、流式控件，明确布局条件。 |
| 88 | `principle/book-independent-sizing` | 2 | 本地组件 | 文字变化和命中范围变化保持独立。 |
| 89 | `principle/book-spacing-group` | 2 | book-start-spacious.jsx | 测组内和组间间距的差距，检查错误出现后归属。 |
| 90 | `principle/book-type-scale` | 2 | book-type-scale.jsx | 按角色挑选有限字号组合，避免让同一滑块缩放所有文字。 |
| 91 | `principle/book-choose-fonts` | 2 | map-wxad-font-family-8.jsx | 按实际小字号和调整后的行高试字形，区分字体实践与宿主继承。 |
| 92 | `principle/book-line-length` | 2 | book-type-scale.jsx | 改变文本长度与排版宽度观察一行字符数和换行。 |
| 93 | `principle/book-baseline` | 3 | book-type-scale.jsx | 同一行混字号和图标时查对照，单独观察基线。 |
| 94 | `principle/book-line-height` | 2 | book-type-scale.jsx | 保持内容相同，用窄宽和字号交叉检查行高。 |
| 95 | `principle/book-link-emphasis` | 2 | book-type-scale.jsx | 比较正文行内与高密度导航链接，强化在语境中变化。 |
| 96 | `principle/book-readable-alignment` | 2 | book-readable-alignment.jsx | 数值、短标签和长段落按内容分别验证对齐。 |
| 97 | `principle/book-letter-spacing` | 2 | 本地组件 | 对大写、标题和正文分别验证字距，保留原语言合字。 |
| 98 | `principle/book-hsl-control` | 2 | book-colored-bg.jsx | 实际界面改变 H/S/L 中某个量，讲清局部可预测范围。 |
| 99 | `principle/book-palette-families` | 2 | book-palette-families.jsx | 用同一组件正对三套角色与状态色，避免无限混用。 |
| 100 | `principle/book-predefine-shades` | 2 | book-colored-bg.jsx | 先锚定表面、文字和边界角色，再补中间阶。 |
| 101 | `principle/book-preserve-chroma` | 2 | 本地组件 | 调明度后对比饱和补偿，观察色样同一视觉家族的读感。 |
| 102 | `principle/book-neutral-temperature` | 2 | 本地组件 | 以邻接面板比较暖灰和冷灰温度一致性。 |
| 103 | `principle/book-contrast` | 2 | book-colored-bg.jsx | 测真实前景和实际背景，文字面积或字号不能替代对比读数。 |
| 104 | `principle/book-redundant-state` | 2 | book-redundant-state.jsx | 保持状态的形、标记或文字，在灰阶依然可分。 |
| 105 | `principle/book-light-direction` | 3 | book-light-direction.jsx | 同光向同时照到凸面和凹面，检查投影方向一致性。 |
| 106 | `principle/book-elevation` | 3 | book-light-direction.jsx | 同一对象在不同高程需有相应近远程度，按层级验证。 |
| 107 | `principle/book-two-shadows` | 3 | book-light-direction.jsx | 独立调节接触影和扩散影，必要时分别测阴影参数。 |
| 108 | `principle/book-flat-depth` | 2 | 本地组件 | 通过邻接色面或明确硬边表达深度，在弱设备也清楚。 |
| 109 | `principle/book-overlap` | 2 | book-overlap.jsx | 跨区卡片是前后关系的一部分，使用时检查不会挡住其他内容。 |
| 110 | `principle/book-photo-quality` | 2 | 本地组件 | 替换成近交付尺寸、主体位置与质感的图，再检验构图决定。 |
| 111 | `principle/book-image-contrast` | 3 | book-image-contrast.jsx | 测图上最差文字区域，平均亮度不足以证明可读。 |
| 112 | `principle/book-asset-size` | 2 | 本地组件 | 按实际最终展示尺寸检查细节，不照原始素材尺寸。 |
| 113 | `principle/book-user-media` | 3 | book-image-contrast.jsx | 展示宽高比不同的用户素材，分别检查容器和主体裁切。 |
| 114 | `principle/book-enrich-defaults` | 2 | book-enrich-defaults.jsx | 提升现有校对控件边界或可读标记，别引入额外装饰。 |
| 115 | `principle/book-accent-border` | 2 | book-enrich-defaults.jsx | 测一条强调边能否使重点可辨，避免所有区块都加同样标记。 |
| 116 | `principle/book-background-treatment` | 2 | book-enrich-defaults.jsx | 对背景图案和文本同时降噪，体现在跨区环境。 |
| 117 | `principle/book-empty-state` | 3 | book-feature-first.jsx | 首次进入就提供下一步，区别已有任务被筛零与首次未创建。 |
| 118 | `principle/book-fewer-borders` | 2 | book-enrich-defaults.jsx | 按组距离优先查边界，再比较边框一刀切带来的噪声。 |
| 119 | `principle/book-rethink-components` | 2 | 本地组件 | 直接在任务中切换装订选择的表达，包含缺省与高度受限条件。 |
| 120 | `principle/book-level-up` | 2 | 本地组件 | 重建卡片前记录可验证的具体观察，固定变量比较复现。 |
| 121 | `pattern/book-hierarchy` | 7 | book-importance.jsx | 主次层级要能跨多个控件与信息层级呈现，确认弹窗不足。 |
| 122 | `pattern/book-spacing-groups` | 4 | book-start-spacious.jsx | 测关系和分区，避免单纯换所有空白。 |
| 123 | `pattern/book-width-fit` | 6 | book-fit-content.jsx | 限宽和独立比例需有两个独立控制量的观测。 |
| 124 | `pattern/book-baseline` | 7 | book-type-scale.jsx | 长行阅读和行内基线要作为两个检查分别观察。 |
| 125 | `pattern/book-palette` | 6 | book-palette-families.jsx | 中性和品牌色是模式组合，跨两种状态检验。 |
| 126 | `pattern/book-light-profile` | 5 | book-light-direction.jsx | 剖面同时呈现凸边与内陷，不能只给抬升样例。 |
| 127 | `pattern/book-elevation` | 8 | book-light-direction.jsx | 相对高程以多个同屏对象作为参照。 |
| 128 | `pattern/book-layered` | 5 | book-overlap.jsx | 从前后遮挡判断重叠，交互命中边界也要独立验证。 |
| 129 | `pattern/book-image-surface` | 6 | book-image-contrast.jsx | 同屏同时暴露图片裁切和文字对比，分别切换输入。 |
| 130 | `pattern/book-accent` | 6 | book-enrich-defaults.jsx | 强调边、色面和暗饰按信息角色分配，不能一次同时全换。 |
| 131 | `pattern/book-empty` | 5 | book-feature-first.jsx | 比较首次创建和已有数据的零结果，首要动作不同。 |
| 132 | `pattern/book-quiet-separation` | 6 | book-enrich-defaults.jsx | 减少边框后依然能区分信息层级，补长字段和窄窗口核对。 |
| 133 | `quality-rule/book-action-weight` | 5 | book-importance.jsx | 检查每个编辑阶段第一眼主操作及聚焦顺序。 |
| 134 | `quality-rule/book-group-spacing` | 4 | book-start-spacious.jsx | 让用户识别相邻字段帮助文本归属，补错误和条件字段。 |
| 135 | `quality-rule/book-responsive-width` | 6 | book-fit-content.jsx | 检查短长标签与极窄宽度，记录溢出和控制分布。 |
| 136 | `quality-rule/book-text-rhythm` | 7 | book-type-scale.jsx | 记录单行基线和实际段落宽度，包含语言长度变化。 |
| 137 | `quality-rule/book-theme-contrast` | 5 | book-colored-bg.jsx | 使用可追溯对比读数，明确字号、字重和状态要求。 |
| 138 | `quality-rule/book-role-colors` | 6 | book-redundant-state.jsx | 分别核对色阶角色及去除颜色后的状态指示。 |
| 139 | `quality-rule/book-depth-scale` | 8 | book-light-direction.jsx | 对照不同层级的接触影和扩散范围，用相邻对象验证。 |
| 140 | `quality-rule/book-field-inset` | 5 | book-field-inset.jsx | 检查暗主题、焦点、错误和禁用，分别观察内陷边界。 |
| 141 | `quality-rule/book-media-crop` | 6 | book-image-contrast.jsx | 同时试极端比率和最差局部光照，分别记录裁切与对比。 |
| 142 | `quality-rule/book-empty-path` | 5 | ArchiveImport.jsx | 区分首次、筛选、错误和恢复，不用一个通用零状态。 |
| 143 | `quality-rule/book-active-nav` | 6 | book-redundant-state.jsx | 核对键盘浏览导航及灰阶时当前项可辨。 |
| 144 | `quality-rule/book-table-scan` | 9 | book-readable-alignment.jsx | 按数字列完成真实比较，补表头关联和窄屏。 |
| 145 | `recipe/book-button-hierarchy` | 14 | book-importance.jsx | 落地按钮视觉令牌与业务含义，覆盖禁用、等待和替代操作。 |
| 146 | `recipe/book-card-spacing-depth` | 27 | compact-action-card.jsx | 给卡片不同密度和暗主题的间距、表面参数。 |
| 147 | `recipe/book-dialog-elevation` | 17 | 本地组件 | 两主题验证对话框与遮罩的分层和交互焦点。 |
| 148 | `recipe/book-drawer-layering` | 16 | Demo.jsx | 在小屏测试抽屉遮挡关系、内容滚动和关闭。 |
| 149 | `recipe/book-input-inset` | 14 | book-field-inset.jsx | 独立检查输入轮廓、背景和禁用提示，实际内陷不应掩盖焦点。 |
| 150 | `recipe/book-form-spacing` | 12 | book-start-spacious.jsx | 表单组使用明确的大小节奏，并独立验证错误状态。 |
| 151 | `recipe/book-type-hierarchy` | 21 | book-type-scale.jsx | 以角色标注标题、正文和元信息，验证断点后继续区分。 |
| 152 | `recipe/book-color-scale` | 15 | book-palette-families.jsx | 给出品牌、表面和语义 token 关系及其应用任务。 |
| 153 | `recipe/book-image-contrast` | 8 | book-image-contrast.jsx | 覆盖图上字在暗部、亮部和不定素材的可读性。 |
| 154 | `recipe/book-empty-state` | 17 | ArchiveImport.jsx | 新用户可立刻开始实际任务，补导入失败与筛选恢复。 |
| 155 | `recipe/book-navigation-emphasis` | 21 | book-redundant-state.jsx | 当前项、焦点和 hover 相互独立，图形和语义同步。 |
| 156 | `recipe/book-table-hierarchy` | 21 | book-readable-alignment.jsx | 表格需兼顾先扫关键列和精确比较，数据变化后继续成立。 |

## 外部关系

原关系中的 15 个非知识、非组件类型端点属于 `registry-example` 类别，分别指向 shadcn/ui、Radix UI 和 Base UI 的外部组件入口。用于恢复知识关系时先识别端点的类型。

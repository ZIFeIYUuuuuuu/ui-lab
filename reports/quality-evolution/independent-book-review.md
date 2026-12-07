# Refactoring UI 知识条目独立验收

模式为 FULL_PRODUCT_UX。只读检查冻结候选 4，原始序号 71–156，90–95 由主 Reviewer 单独处理。阅读条目、检查其实现与场景动作，并将推荐、反面、对照两侧的浏览器证据关联到 Knowledge ID。角色为设计规则学习者、实施者或品质检验者。没有发出外部业务动作。

80 条中 75 条通过本轮评分，5 条未通过，0 条待补证据。以 90 分、无 P0 和未解决 P1、两种实现与案例对照有实际价值为阈值。通过仅限这一冻结构建上的证据。

## 需要处理的问题

### IBR-01 · P1 · quality-rule/book-media-crop

复现步骤为桌面 1280px 打开并排，然后两侧选 1 / 1，然后在垂直焦点按 End，然后点采样文字底纹。期待采样窗口与实际字幕背后的颜色区域相同。

figure 为 420×420，图片为 420×400。字幕底边 813.5，图片底边 793.5。36.75px 的字幕有 20px 覆在承托色，算法仍把整段投射到图片底部。显示 12.74:1 和 1.52:1；截图可见图片未填满。 max-height:400px 使方形媒体框与图像底边脱离。measureDarkness 以图像底边推算字幕，而字幕相对 figure 定位。 [浏览器数据与录屏目录](evidence/independent/book-risk-candidate-4/result.json)

确保 reflow 时 img 填满媒体框，或按真实矩形交集采集图片及承托底色。用相同视口与两极焦点复测。

### IBR-02 · P1 · quality-rule/book-field-inset

复现步骤为390px 打开并排，然后勾选深色表面，然后键盘进入送样编码，然后清空后点检查边界。期待普通、焦点、错误、禁用四态均可切换，焦点与错误不被内阴影吞没。

焦点有 3px 描边，仍能检测内阴影。清空后 :invalid 为 false、aria-invalid 未设置，输入始终 enabled，无法切换禁用。 InsetBoundaryInspection 仅读内阴影与主题，没有状态变化路径。 [浏览器数据与录屏目录](evidence/independent/book-states-candidate-4/result.json)

加入可操作的错误及锁定状态，两个主题分别复验。

### IBR-03 · P1 · recipe/book-drawer-layering

复现步骤为390px 打开推荐，然后打开项目设置，然后向下滚动 420px，然后Esc 关闭，然后与 floating-drawer 推荐执行同样步骤。期待在独立 recipe 验证其暗主题、前后层级及窄屏可关闭。

两例滚动与关闭均可用；两例 DOM 类名、白色表面与阴影完全相同，没有暗主题。文章围绕暗主题与窄视口，但只能在相同旧场景复现。 recipe Component 直接重用两个基础案例入口，未编排额外任务。 [浏览器数据与录屏目录](evidence/independent/book-risk-candidate-4/result.json)

复用 Vaul 基础并加入专业场景及主题，保留真实滚动、焦点和关闭动作。

### IBR-04 · P2 · principle/book-build-iterate

复现步骤为390px 打开推荐，然后先后按同一时间 09:00 预约两个不同名字，然后改 10:00 再提交。期待冲突输入保留，并在可修字段附近说明修复办法。

数据保持正确且修复成功。表单外只读到「09:00 已安排校对」，与成功结果相似；时间控件没有 aria-invalid 或 aria-describedby。 冲突与成功没有通过字段级关联分别反馈。 [浏览器数据与录屏目录](evidence/independent/book-states-candidate-4/result.json)

冲突文字明确已有预约，关联时间字段并提示改用其他时段。

### IBR-05 · P2 · recipe/book-input-inset

复现步骤为390px 打开并排，然后按核对编码触发空值错误，然后输入有效编码并再次核对，然后勾选交付已锁定。期待深浅表面各可测错误、焦点与禁用。

用同一表面完成全部操作；两个并排侧都没有主题控制。 组件只改变 locked 状态。 [浏览器数据与录屏目录](evidence/independent/book-states-candidate-4/result.json)

提供主题选项，或在本文明确主题检查使用关联 rule 入口。

### IBR-06 · P2 · principle/book-photo-quality

在并排页面两侧上传仓库中的人物照片并把裁切焦点按至 End。推荐加载对象 URL 并实际更改图片焦点。反例仍保留两个可用控件并更新文件名，页面没有图像，画面不响应裁切。当前分数 89。可让反例真实呈现不理想的素材处理，或明示占位并移除无效控件。[候选 6 的文件操作与画面数据](evidence/independent/book-recheck-candidate-6/result.json)

## 各条目结论

| 序号 | Knowledge ID | 状态 / 总分 | 判断 |
| --- | --- | --- | --- |
| 71 | `principle/book-feature-first` | PASS / 95 | 首屏即提供预约与总览绕路形成真实任务成本；限界保留合规导航。 |
| 72 | `principle/book-defer-detail` | PASS / 94 | 宽窄结构切换确实改变信息编排，装饰分支维持同一地址与交付期。 |
| 73 | `principle/book-build-iterate` | FAIL / 87 | 重复预约被拒且可修正；错误结果语言容易读成提交成功，且外置提示无字段关联。 |
| 74 | `principle/book-personality` | PASS / 93 | 语气切换连动至少字体与界面表面，反例仍能完成原任务。 |
| 75 | `principle/book-limit-choices` | PASS / 91 | 可选阶梯真实减少，样例只作用于一个按钮，跨组件一致性须在迁移场景另验。 |
| 76 | `principle/book-importance` | PASS / 94 | 交付任务切换后主指标数保持一个，反例同时突出两个，任务优先关系可见。 |
| 77 | `principle/book-size-weight` | PASS / 91 | 标题大小和说明大小耦合存在可测反差；字号、常量字重和前景三项不能任意独立控制。 |
| 78 | `principle/book-colored-bg` | PASS / 94 | 暖沙和花灰实际换辅助文本颜色，避免灰字永远复用；对比测量应交给真实对比条目。 |
| 79 | `principle/book-deemphasis` | PASS / 94 | 背景信息展开后仍可读，两侧佐证竞争元素字重改动。 |
| 80 | `principle/book-labels` | PASS / 94 | 单份与多份的语境差异实际可切换，重复标签反例遵循同一数据。 |
| 81 | `principle/book-semantic-structure` | PASS / 94 | 字号真实变化，原生 h3 与模拟 p 的语义差由角色读出且不依赖装饰。 |
| 82 | `principle/book-weight-contrast` | PASS / 93 | 同旁注下可改变面积，视觉重量不限于颜色；无法作普适知觉量表。 |
| 83 | `principle/book-action-semantics` | PASS / 93 | 配置过渡调整确认按钮的优先权，文章交代危险提醒保持独立。 |
| 84 | `principle/book-start-spacious` | PASS / 94 | 紧凑状态仍可选工单，推荐 10px 与反例 4px 可见；最小触摸范围要放到宿主复验。 |
| 85 | `principle/book-spacing-scale` | PASS / 94 | 三组真实间距自同一密度输入产生，反例体现现场随意调整。 |
| 86 | `principle/book-fit-content` | PASS / 93 | 短编号搜索仍能返回样例结果，20ch 控件和铺满控件在宽容器中有明确差异。 |
| 87 | `principle/book-grid-width` | PASS / 94 | 窄容器测试实际滚动宽度，交付记录仍可打开，证明不是纯静态网格。 |
| 88 | `principle/book-independent-sizing` | PASS / 94 | 文字、内距确实独立，计数印章可使用；反例过拟合统一比例。 |
| 89 | `principle/book-spacing-group` | PASS / 90 | 标签和值间距实际小于组间；错误动态不在这个只读检视场景内。 |
| 96 | `principle/book-readable-alignment` | PASS / 94 | 数量排序结果 340 和末位对齐都有实际 DOM 读数，文本维持起始对齐。 |
| 97 | `principle/book-letter-spacing` | PASS / 93 | 字号角色能观察字距差；文章提及合字，样例结论限于所示内容。 |
| 98 | `principle/book-hsl-control` | PASS / 95 | 以相同输入比较 HSL 和 RGB 通道实际改变，边界指出这不证明感知等距。 |
| 99 | `principle/book-palette-families` | PASS / 95 | 警示与品牌三套色组用实际场景切换，反例仍保留警示文本避免把颜色当唯一线索。 |
| 100 | `principle/book-predefine-shades` | PASS / 94 | 更换主色相使正文、表面和边界令牌实际联动，锚点比色带足够直观。 |
| 101 | `principle/book-preserve-chroma` | PASS / 91 | HSL 补偿只是局部演示，结合文章限制可以验证色相连续，无法推导视觉等差。 |
| 102 | `principle/book-neutral-temperature` | PASS / 93 | 实际灰阶相邻变化可见，冷热一致性与色度承担的角色区分清楚。 |
| 103 | `principle/book-contrast` | PASS / 95 | 底板与半透明层都实际取样，键盘能重设，读数限于主文字及演示纯色。 |
| 104 | `principle/book-redundant-state` | PASS / 95 | 灰度下切换两种业务结果，推荐的图形和文字都能区分，反例维持字段状态通道。 |
| 105 | `principle/book-light-direction` | PASS / 93 | 环境光切换真实更新亮侧和阴影偏移。对比同时保留凸面与凹面。 |
| 106 | `principle/book-elevation` | PASS / 93 | 实际各职责有不同投影，扁平状态不过度暗示 DOM 层栈。 |
| 107 | `principle/book-two-shadows` | PASS / 93 | 能关闭任一接触或扩散影，两条相同阴影的反面结构合理。 |
| 108 | `principle/book-flat-depth` | PASS / 94 | 按压真实反映落差，仍能用文本辨识业务状态。 |
| 109 | `principle/book-overlap` | PASS / 94 | 实际跨界与内容区内位置能够复验，重叠并未只靠说明文案。 |
| 110 | `principle/book-photo-quality` | FAIL / 89 | 推荐显示真实素材并可裁切；反例有意保留占位但仍显示不改变画面的裁切操作。 |
| 111 | `principle/book-image-contrast` | PASS / 93 | 同一图片焦点变化时说明承载不移，弱覆盖层反例合乎真实常见做法。 |
| 112 | `principle/book-asset-size` | PASS / 94 | 缩放真实 SVG 描边、细节随目标尺寸改变，按钮仍能进入检索。 |
| 113 | `principle/book-user-media` | PASS / 94 | 实际文件对象 URL 与可切换容器比值均有证据；文件清理逻辑清晰。 |
| 114 | `principle/book-enrich-defaults` | PASS / 94 | Space 可触发原生控件的状态，反例将标记与可访问复选语义分离。 |
| 115 | `principle/book-accent-border` | PASS / 94 | 实际改变墨色角色，强调边保持唯一，状态不会完全依赖颜色。 |
| 116 | `principle/book-background-treatment` | PASS / 93 | 展开长说明后可比背景干扰，装饰与内容可独立复验。 |
| 117 | `principle/book-empty-state` | PASS / 95 | 真实保存第一次校样，确认可回来查找，已存在记录也不会退回首访。 |
| 118 | `principle/book-fewer-borders` | PASS / 93 | 展开旧稿后查看真实边线与组内间距，分隔不完全消失。 |
| 119 | `principle/book-rethink-components` | PASS / 94 | 同一装订选择任务比较点按区域及说明的邻接关系，原生单选语义保留。 |
| 120 | `principle/book-level-up` | PASS / 94 | 重建侧真实支持行高、字距、阴影，不只比照片中的结果。 |
| 121 | `pattern/book-hierarchy` | PASS / 94 | 收起展开条件后，辅助控件角色与主要流程可同时检查。 |
| 122 | `pattern/book-spacing-groups` | PASS / 94 | 通知与格式各自字段组，并可保持两组真实选择状态。 |
| 123 | `pattern/book-width-fit` | PASS / 94 | 长标签和窄父容器同时参与判别，可测水平溢出。 |
| 124 | `pattern/book-baseline` | PASS / 94 | 标题长度、版次基线和正文行宽可分别观察。 |
| 125 | `pattern/book-palette` | PASS / 94 | 亮暗承托面与品牌功能保持可比较，两个中性表面的不一致确实出现。 |
| 126 | `pattern/book-light-profile` | PASS / 94 | 真实按压触发 inset，按下而非静态改字的剖面有说服力。 |
| 127 | `pattern/book-elevation` | PASS / 94 | 打开再完成回到原表面，前后覆盖与阴影实际分开。 |
| 128 | `pattern/book-layered` | PASS / 94 | 改变证稿签后层叠位置仍有差，受测位置保持可交互。 |
| 129 | `pattern/book-image-surface` | PASS / 90 | 横向与方形样本、传记交互成立；可复用同一图片框，但 420px 方形媒体框底部露出承托色。 |
| 130 | `pattern/book-accent` | PASS / 94 | 含真实校验状态，反面多个强调线索明显争夺入口。 |
| 131 | `pattern/book-empty` | PASS / 95 | 从首次登记到筛选为空和恢复真实完整，两种空因相互独立。 |
| 132 | `pattern/book-quiet-separation` | PASS / 93 | 切换密度保留区域标题，分界实际比较可见。 |
| 133 | `quality-rule/book-action-weight` | PASS / 90 | 实时数可用主底色，证明填充竞争；焦点顺序与其他显著线索仍需人工核对。 |
| 134 | `quality-rule/book-group-spacing` | PASS / 90 | DOM 测量重现错误归属风险；只有单纯标签字段，错误分支不在该质量检查例中。 |
| 135 | `quality-rule/book-responsive-width` | PASS / 94 | 实际窄盒溢出为 0 或正值，驱动测量来自容器尺寸变化。 |
| 136 | `quality-rule/book-text-rhythm` | PASS / 94 | 正文放大，测得首行变动；文章把混字号对齐和段落长度拆开。 |
| 137 | `quality-rule/book-theme-contrast` | PASS / 97 | 实测 3.36:1，16px 正文按 4.5 未通过，24px 常规和 19px 粗体按 3 通过；反面错误放行普通正文。 |
| 138 | `quality-rule/book-role-colors` | PASS / 95 | 角色核查与灰度辨识分开，实际状态词和图标可区分。 |
| 139 | `quality-rule/book-depth-scale` | PASS / 93 | 深主题能测到 3 种与 1 种投影，阴影计数仍须配同屏位置判断。 |
| 140 | `quality-rule/book-field-inset` | FAIL / 83 | 浅深界面及焦点可测，但空值保留有效状态，错误和禁用无法复验。 |
| 141 | `quality-rule/book-media-crop` | FAIL / 79 | 1:1 下 420px 容器内图片高 400px，采样窗口和绘制区域错位；对比读数无效。 |
| 142 | `quality-rule/book-empty-path` | PASS / 95 | 真实 JSON 导入和错误恢复保留已有数据，首次、权限与筛选状态独立。 |
| 143 | `quality-rule/book-active-nav` | PASS / 95 | 灰度保留当前形状，键盘移动没有改当前页语义，激活才变化。 |
| 144 | `quality-rule/book-table-scan` | PASS / 90 | 数字尾端对齐检测真实；排序、空值、精度则要按文章说明另测。 |
| 145 | `recipe/book-button-hierarchy` | PASS / 90 | 确认和预检使用不同变体；此例无异步等待或主题切换。 |
| 146 | `recipe/book-card-spacing-depth` | PASS / 90 | 可抬高表面及展开说明验证空间变化，暗色适用性仍需要在产品校验。 |
| 147 | `recipe/book-dialog-elevation` | PASS / 94 | 原生 dialog 有模态语义和关闭，两个实际表面及遮罩与扁平反面可区分。 |
| 148 | `recipe/book-drawer-layering` | FAIL / 82 | 390px 可滚动、固定脚栏、Esc 关闭。但包装旧 floating-drawer 后场景相同，暗主题不存在。 |
| 149 | `recipe/book-input-inset` | PASS / 91 | 真实提交空值、修补、锁定均成立，只能核对一种表面主题。 |
| 150 | `recipe/book-form-spacing` | PASS / 94 | 空值触发后能从原位修补，输入与错误描述关联可读。 |
| 151 | `recipe/book-type-hierarchy` | PASS / 94 | 长正文紧凑视口下标题层级仍独立，内容影响断点测试与文字角色。 |
| 152 | `recipe/book-color-scale` | PASS / 95 | 故障改变实际控件文字和令牌颜色，反面只有文字没有语义色区分。 |
| 153 | `recipe/book-image-contrast` | PASS / 90 | 长标题及收藏可实际执行；固定图像不能证明在未知素材中一概通过。 |
| 154 | `recipe/book-empty-state` | PASS / 95 | 管理区只在有记录时出现，导入失败和恢复都有独立真实动作。 |
| 155 | `recipe/book-navigation-emphasis` | PASS / 95 | 键盘焦点和 hover 与被选中机制分开，窄布局当前项可辨。 |
| 156 | `recipe/book-table-hierarchy` | PASS / 94 | 两数值列检验实际排序状态与读数，标题和对象角色明确。 |

[各项评分与证据索引](independent-book-review.json)

对比度条目使用三个已渲染的字号与字重测得同一个 3.36:1。本文只验演示的分支逻辑。把这组字样用于实际中文、日文与韩文字体时，合理的大字尺寸须按所用字体的对应尺度评估。[W3C WCAG 2.2 对比度说明](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## 后续候选复验

- principle/book-build-iterate · PASS / 95 分。两次同槽发出可访问且可修的冲突提示，焦点回到时间输入；改为 10:15 后成功。 [实际操作证据](evidence/independent/book-recheck-candidate-6/result.json)
- quality-rule/book-field-inset · PASS / 95 分。两主题均复验普通、键盘焦点、错误与禁用；消息与控件关联，凹入分别报出。 [实际操作证据](evidence/independent/book-recheck-candidate-6/result.json)
- quality-rule/book-media-crop · PASS / 94 分。两比例两端焦点下字幕和图片底边对齐；1:1 的实际图片高度从 400px 变为 420px。 [实际操作证据](evidence/independent/book-recheck-candidate-6/result.json)
- recipe/book-input-inset · PASS / 95 分。两主题均可用真实提交、修补和锁定保留完整交互。 [实际操作证据](evidence/independent/book-recheck-candidate-6/result.json)
- recipe/book-drawer-layering · FAIL / 82 分。两主题顶底层次、114–160px 内部滚动及焦点回返均可验证。保存后重新打开丢失已勾选项。 [实际操作证据](evidence/independent/book-recheck-candidate-6-drawer-persist/result.json)
- principle/book-photo-quality · PASS / 94 分。占位时无裁切控件，仍可先确认感受风险。真实文件载入后两侧都可调整焦点并确认。 [实际操作证据](evidence/independent/book-recheck-candidate-7-photo/result.json)

### IBR-07 · P1 · recipe/book-drawer-layering

推荐、反面、并排均出现保存成功，但重新打开复选项未选中。两主题均可复现。 抽屉关闭使 DOM 非受控复选框卸载。保存只改布尔提示。 [复现与操作录屏目录](evidence/independent/book-recheck-candidate-6-drawer-persist/result.json)

将草稿选项与已保存项分别存为状态，打开恢复已存，保存提交草稿，取消不提交。

候选 8 复验通过，95 分。两主题均能滚动到末项，实际滚动 114–160px。保存后的勾选重新打开仍在，取消本轮改动后恢复已存选择。焦点回到打开按钮。 [保存、取消与焦点证据](evidence/independent/book-recheck-candidate-8-drawer/result.json)

## 冻结候选 8 的最终范围结果

原始序号 71–156 的指定子范围共 80 条。候选 8 上 80 条均达到 90 分门槛，分数范围 90–97。本范围无未解决的 P0/P1。初审记录保留候选 4 原始分数，独立复验写入对应的后续评分。与此前评分快照相比，共 13 条仅有共享表格、输入样式或媒体高度的哈希变化。候选 8 逐条复跑，独立入口 26 次、并排两侧 26 次均通过。[独立入口](evidence/independent/book-candidate8-standalone/results.json) · [并排操作](evidence/independent/book-candidate8-comparison/results.json) · [最终分数、源文件哈希与原始证据](independent-book-review.json)

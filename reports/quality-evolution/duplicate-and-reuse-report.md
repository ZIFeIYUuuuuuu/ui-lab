# 重复案例与源码复用

在 809 个 JSX 文件上解析 AST，并为 159 个 CSS 文件、469 个 HTML 入口逐文件记录哈希。相同 AST 结构仅用于识别候选。推荐、反例和比较页面使用同一薄入口本身属于正常复用。

发现 28 个共享实现组和 27 个同名操作组。保留原始 ID 和原关系。每组以当前缺失的独立任务及验收行为作为改造依据。书籍章节相同、样式相同或共用原语均不足以认定知识重复。

| 实际实现 | 关联条数 | 知识 |
| --- | ---: | --- |
| `knowledge/shared/fieldnotes/book-type-scale.jsx` | 8 | 为文字角色手选字号尺度、按阅读体验限制段落长度、并排混字号优先看文字基线、以字号和行宽共同决定行高、按语境决定链接强调程度、文字基线与可读宽度、文本宽度与基线、Typography 层级 |
| `knowledge/shared/fieldnotes/book-importance.jsx` | 7 | 按任务重要性安排显著性、同时调节字号、字重与对比度、从弱化竞争元素入手、按当前任务安排操作样式、主次视觉层级、主要操作辨识、Button 视觉主次 |
| `knowledge/shared/fieldnotes/book-start-spacious.jsx` | 6 | 从宽裕留白逐步收紧、间距和尺寸采用有区分度的尺度、组间距大于组内距、间距分组、表单分组可辨、Form 间距系统 |
| `knowledge/shared/fieldnotes/book-light-direction.jsx` | 6 | 以统一光向区分凸起与凹入、阴影要与相对高程一致、分别调节接触阴影和扩散投影、凸起与嵌入剖面、相对高程、高程和接触关系 |
| `knowledge/shared/fieldnotes/book-enrich-defaults.jsx` | 6 | 优先强化已有控件与标记、用少量强调边表达重点、以低干扰背景塑造区块、先试间距、背景差和阴影做分隔、强调边与弱装饰、减少边框与信息分层 |
| `knowledge/shared/fieldnotes/book-colored-bg.jsx` | 5 | 用与底色相关的次级文字色、选择能解释色相、饱和度和明度的表示、用真实角色锚定色阶、保证实际前景背景对比、真实界面文字对比 |
| `knowledge/shared/fieldnotes/book-image-contrast.jsx` | 5 | 统一文字背后的局部对比、用固定比例和裁切管理不确定图片、图上文字与稳定媒体框、图片比例与最差局部对比、Image Contrast 图像文字 |
| `knowledge/shared/fieldnotes/book-fit-content.jsx` | 4 | 按内容限制有效宽度、固定、限宽和流体按内容选用、内容限宽与独立比例、组件宽度与内容匹配 |
| `knowledge/shared/fieldnotes/book-redundant-state.jsx` | 4 | 用双重线索表达状态、配色色阶与状态提示、导航当前态、Navigation 当前项 |
| `knowledge/patterns/map-wxad-bm-3/implementation/Rotor.jsx` | 3 | 用可调转盘识别手感差异、释放速度决定惯性距离、使用回弹表达落点确认 |
| `knowledge/shared/fieldnotes/map-wxad-functional-motion-5.jsx` | 3 | 区分按下预反馈和真实选中、投票粒子与计数要有因果关系、按下即时响应，业务结果另行反馈 |
| `knowledge/shared/fieldnotes/map-emil-agents-with-taste-2.jsx` | 3 | 把审美判断写成可观察的差异、描述可复验的设计因果、用快速往返动作评审 A/B |
| `knowledge/shared/fieldnotes/book-feature-first.jsx` | 3 | 从真实任务起步、为首次无数据建立独立路径、任务导向的空状态 |
| `knowledge/shared/fieldnotes/book-readable-alignment.jsx` | 3 | 按内容类型对齐、表格扫描与比较、Table 信息层级 |
| `knowledge/shared/fieldnotes/book-palette-families.jsx` | 3 | 按中性、主色和语义色组织色板、中性与品牌色阶、Color Scale 色阶系统 |
| `knowledge/interactions/drawer-dismiss/examples/avoid/Demo.jsx` | 2 | 为抽屉手势定义分支和停点、抽屉停点提供稳定的层级位置 |
| `knowledge/shared/fieldnotes/map-wxad-facing-agents-and-designers-6.jsx` | 2 | 给走查意见附上 DOM 锚点、用画面指向建立对话所指 |
| `knowledge/shared/fieldnotes/map-wxad-font-family-8.jsx` | 2 | 内容字体与宿主环境保持关联、按主要使用尺度挑字体 |
| `knowledge/shared/fieldnotes/map-wxad-interactive-design-in-ai-13.jsx` | 2 | 过渡中保持继续操作的能力、过渡允许即时反向输入 |
| `knowledge/interactions/hover-fill/examples/avoid/Demo.jsx` | 2 | 从一个交互手法提炼完整取舍、同组目标共用一个 HoverFill |
| `knowledge/shared/fieldnotes/map-wxad-functional-motion-3.jsx` | 2 | 相邻工具共享提示层和短宽限、相邻工具提示首次延迟、后续立即 |
| `knowledge/shared/fieldnotes/map-wxad-trail-3.jsx` | 2 | 用不同响应速度表现拖尾、装饰性指针反馈可以用弹簧插值 |
| `knowledge/shared/fieldnotes/map-wxad-wxad-21.jsx` | 2 | 卡片到详情保持图像身份、放大后仍是同一个可操作对象 |
| `knowledge/shared/fieldnotes/compact-action-card.jsx` | 2 | 紧凑工作台中的可操作卡片、Card 间距与深度 |
| `knowledge/shared/fieldnotes/book-defer-detail.jsx` | 2 | 用低保真先定结构、以字体、色彩、圆角和语气形成一致个性 |
| `knowledge/shared/fieldnotes/book-overlap.jsx` | 2 | 让需要连接的视觉层跨过边界、重叠与前后层 |
| `knowledge/shared/fieldnotes/book-field-inset.jsx` | 2 | 嵌入控件边界与状态、Input 凹入处理 |
| `knowledge/shared/fieldnotes/ArchiveImport.jsx` | 2 | 空状态下一步、Empty State 首次使用 |

优先分拆排版、主次、间距和高程案例。它们把行宽与基线、字号与对比、组内与组间距离、接触影与扩散影混在同一操作里。保留底层布局、材质和计量逻辑，并给章节配方、原则及质量检查安排各自的实验输入。

[完整结构、依赖及分组](knowledge-audit.json)

## Stage 2 关联决策

[质量关联索引](../../catalog/quality-families.json) 列出 21 个学习路径。每组指定一个起点及各条独立复验行为。原始来源和上下游关联仍由原始关系图提供。把实现是否重复和规则是否重复分别核查。编辑依据显示高重叠案例中的问题是同一行为被重复使用；知识关注的对象、输入或适用条件仍有差异，因此保留每条规则。

import json,pathlib
r=pathlib.Path(__file__).resolve().parents[1];raw=json.load(open(r/'catalog/original-data.json'));index=json.load(open(r/'catalog/knowledge-index.json'));registry=json.load(open(r/'catalog/example-registry.json'));libraries=json.load(open(r/'catalog/library-registry.json'));plural={'technique':'techniques','pattern':'patterns','principle':'principles','interaction':'interactions'}
expected=['technique/dialog-primitive-focus','technique/direct-drawer-transform','technique/css-clip-path','pattern/adaptive-popover','principle/executable-design-judgment','principle/map-wxad-2023-5','principle/map-wxad-adui-6','pattern/map-wxad-bm-3','principle/map-wxad-carousel-3','interaction/map-wxad-carousel-5'];assert [k['id'] for k in raw['knowledge'][10:20]]==expected
notes=[
{'title':'弹窗出现了，键盘却还在背景里','scene':'打开权限设置后，眼睛已经看到弹窗，但 Tab 仍在背景工具栏里走。这不是补一个 z-index 能解决的事：显示层级和输入生命周期是两种职责。','reason':'使用现有 Radix Dialog 1.1.15 的 Root、Trigger、Portal、Overlay、Content、Title、Description 和 Close。Portal 将渲染移出裁切祖先；Overlay 表达模态关系；Content 的焦点范围负责 Tab 环绕与 Escape。名称输入通过 onOpenAutoFocus 明确接收初始焦点，取消和保存通过 Close 结束，焦点回到实际 Trigger。','implementation':'入口返回、初始焦点、环绕与背景不可交互分别验证。输入名称与选择范围是真实表单；保存只改变本地状态。不要再给 Primitive 复制一套 document keydown 监听器，也不要因使用 Dialog 就声称已拥有拖动、滚动冷却或停靠点。','avoid':'反例只 setOpen 控制可见性，既不设初始焦点也不拦截 Tab。背景计数器仍能被键盘命中并激活，Esc 不关闭，手动关闭后失焦。这些是可操作的输入缺陷，而不是外观差异。','limits':'适用于模态编辑和确认流程。非模态辅助 Popover 应独立决定焦点语义。命名、错误说明、业务退出保护不由 Primitive 自动替你设计。','params':'初始目标为名称输入；关闭途径为取消、保存、Escape。MUST 保留可聚焦的显式关闭入口。SHOULD 先复用现有 Primitive 而非手写完整焦点栈。','test':'鼠标打开后检查 input 聚焦；Tab 与 Shift+Tab 多次循环，确认焦点始终在模态范围；Escape 和保存各走一次，确认回到入口。反例验证焦点能到背景，并通过明确关闭按钮退出。','head':['可见不等于输入已经迁移','把生命周期交给 Primitive','哪些职责仍属于抽屉','在反例里找焦点逃逸']},
{'title':'拖动一层，不必让整个子树跟着重算','scene':'长列表里移动抽屉时，看起来只有外壳在动，代码却可能更新一个被几百个后代继承的 CSS 变量。局部运动因此带上了更大的样式传播范围。','reason':'推荐用 Pointer Events 抓取把手，pointer capture 保持出界释放路径，以 requestAnimationFrame 合并同帧输入，只在目标面板上写 transform。正文独立滚动，不把长内容本身变成拖动区域。两边使用相同条数、DOM 内容、视口与把手，变量实现是针对性反例。','implementation':'位移存在 ref 中，不逐帧 setState。每帧只排一个回调；up/cancel 取消待执行帧，使用 180ms 复位，再清除内联 transform 或祖先变量。对话框关闭与卸载也清理，避免下一次打开继承残留。演示记录真实写入次数，不把它叫 FPS。','avoid':'反例把 --p2-drag-y 写到包含整个列表的共同祖先，面板读取变量定位，变量沿后代继承。它仍能拖动和复位；问题是更新作用域，不是必须人为制造卡顿。','limits':'在大多数设备上是否更快需要实测。不能因直接写 transform 就承诺合成线程、恒定帧率或零重算。这个案例只做把手拖动与复位，不是完整滚动仲裁系统；相关机制另见既有 Drawer 知识。','params':'后代条数 100–800，默认 400；位移单位 px。复位 180ms 为本地参数。MUST 在取消和卸载清理帧与内联样式；SHOULD 将高频更新限制在被拖动节点。','test':'把相同长列表调到 800；缓慢与快速拖动、移出把手、释放和取消，查看作用域与清理结果。使用真实浏览器 CDP Performance 采样样式重算指标；只记录当前运行观察，不推导跨设备优劣。','head':['一个局部运动为什么影响后代','把高频写入留在目标节点','释放、取消和关闭的清理','反例不需要假装卡顿']},
{'title':'让轮廓动，别让按钮的命中区动','scene':'悬停后按钮忽然变宽，会把旁边内容挤走。静态效果看起来像填充，实际改变的是布局，指针与文字都可能被迫重新定位。','reason':'在按钮内部创建不拥有指针的装饰伪元素，用 clip-path 裁剪该层。四顶点多边形保持相同点数与对应顺序，从左、从右或从上展开；按钮宽高、文字和点击区域保持固定。不同顶点数量不是同一条连续插值路径。','implementation':'四点示例分别让左右边界或上边界重合，再过渡到完整矩形。三角形选项使用静态切换，不承诺从四点路径平滑过渡。overflow 裁切、isolation 与文字 z-index 分别负责可见范围和层级。CSS.supports 仅确认语法支持，不能代替中间帧验证。','avoid':'反例在相同按钮上改变 padding 与边框厚度。它确实影响相邻标签的位置和自身命中矩形，可以通过前后边界框测量观察。','limits':'适用于按钮装饰，不适合用裁切隐藏仍可聚焦的重要表单字段。path()、polygon()、inset() 的插值条件不同；本地仅验证当前 Chromium 的同点数 polygon，其他浏览器不得从结果推断通过。','params':'四点过渡 360ms，cubic-bezier(.2,.8,.2,1)，全部为本地实验值。三点分支与强制静态回退关闭过渡；reduced-motion 同样直达状态。','test':'每个方向分别进入、退出、键盘 Focus 和触屏预览；记录开始、中间和结束的实际 computed clip-path，确认中间值不同于两端；检查按钮边界框不变。再切换三角形与静态回退。','head':['从命中区稳定性开始','先确认两条路径能不能插值','轮廓、文字和裁切分开处理','用尺寸变化隔离反例']},
{'title':'浮层脱离裁切后，仍要记得自己的入口','scene':'名单放到 overflow 容器里会被切掉，挪到 body 又可能在滚动后停在旧位置。解决裁切和维持锚定需要一起考虑。','reason':'本地采用真实 @floating-ui/react 0.27.16：FloatingPortal 处理渲染层，useFloating 管坐标，offset、flip、shift、arrow、size 分别处理距离、翻转、横移、箭头和可用尺寸。autoUpdate 只在浮层与入口同时挂载时注册，关闭后清理。','implementation':'fixed 策略的坐标属于视口。非模态 FloatingFocusManager 将初始焦点送到搜索框，Tab 在页面语境中继续走，Escape 和选择项目关闭后返回入口。名单是对话式辅助内容，不把它伪装成已实现完整方向键语义的 ARIA menu。嵌套的两个滚动区、移动锚点按钮与窗口缩放都是真实重算路径。','avoid':'反例把固定 absolute 坐标放在裁切容器内，不监听滚动，也不处理碰撞。打开后移动锚点或缩窄窗口，会实际暴露相对位置和裁切问题。','limits':'空间过小或任务过长时，应考虑独立页面或 Drawer，而非继续缩小浮层。定位库不自动提供任意组件的业务语义。animationFrame 监听仅在打开时启用，以跟踪变换中的锚点；不把这个实验配置无条件推广给所有 Popover。','params':'偏移 10px，碰撞 padding 12px，最大高 320px；最小可读高 80px 是本地选择，极端短窗口需重新判断。这些不是原作者给出的普适数值。','test':'打开并输入，选择项目，Esc 返回；滚动两个祖先、移动入口、缩放视口，记录箭头与翻转。关闭后读取定位计数，再滚动和 resize，确认计数不再增长。','head':['裁切和锚定是两道题','成熟定位算法在这里各做什么','焦点策略不能由坐标算法代替','固定坐标如何失去关系']},
{'title':'把“更自然”拆成可以反驳的选择','scene':'“做得更高级”没有说明对象、状态或任务。开发者即使写出参数，也不知道什么情况下应该沿用、什么时候必须换一种反馈。','reason':'决策工作台让操作者选择意图、当前和目标状态、元素类型、频率、方向与运动方式，然后运行同一段真实 UI。decideMotion 是可读函数，按条件返回时长、缓动、帧序列、理由和边界。它没有调用模型，更没有用固定回复冒充模型判断。','implementation':'先判断状态是否真的变化，再判断精确输入、高频和系统减少动态是否应走即时分支。错误用短横向反馈，空间关系用有方向的小位移；退出与进入使用不同曲线。操作者选择与规则冲突时，必须说明哪个条件覆盖了偏好。例如选“错误”再选缩放，当前规则优先错误的横向提示。每个结果包含预计状态与可执行的验收描述。','avoid':'反例让同一任务保留“更高级、更丝滑、更自然”的文本框，但固定使用无关 1100ms 旋转。不是在模拟某个模型一定会犯错，而是在具体展示没有条件映射时，参数与意图之间缺少可审核关系。','limits':'这是一套有边界的项目判断，而非普适审美公式；不能覆盖真实任务差异。若需求只是没有反馈的业务失败，优先修业务状态，不能靠动效掩盖。元素大小、输入方式、退出保护和辅助技术仍需目标项目验证。','params':'即时分支 0ms；错误 180ms/±4px；进入 220ms，退出 140ms；位移按按钮 4px、浮层 12px；初始缩放 .95。这些是本地工程建议，SHOULD 可因任务调整，MUST 保留理由与同路径证据。','test':'逐项改变七个条件，核对输出与实际 state、duration 和动画方向；同状态、高频、精确输入与 reduced-motion 走静态。快速反向不丢状态。“定位被评审元素”把焦点和描边指向真实 data-p2-target，并输出确切选择器。用这个对象说明反馈，而非写“这里不够高级”。','head':['形容词为什么难以交接','从条件走到参数，而非从参数猜意图','把覆盖条件和适用边界写出来','模糊描述的实际代价']},
{'title':'一张截图没有画出所有约束','scene':'760px 参考稿里的标题很短，保存动作正好在右上角。页面变窄或内容变长后，照搬像素位置就会让主要动作离开可见区域。','reason':'先把静态稿拆成不随环境改变的约束：文档标题可读、保存可达、项目导航能找到、正文独立承载长内容。示例附本项目自绘 SVG 参考稿，不分发外部设计稿。随后用同一套真实 HTML 重建响应式设置页。','implementation':'模拟宽度 280–760px，同时受实际容器宽度限制；container query 在 540px 改变两栏/单栏布局。标题允许长词断行，工具栏换行，窄屏项目导航变为紧凑横排，正文可滚动。按钮仍更新本地保存状态，页面不是只有截图。','avoid':'反例把子页面固定在 760px，宽标题和保存按钮维持横排，再让窄容器裁切。相同内容与输入路径下，触屏用户看不到右侧主要操作；键盘可能触发隐式滚动，不能据此声称触屏也同样可达。','limits':'这不是像素对齐考核，也不是重做知识库网站。只在独立 Demo 子树重建虚构文档页。简单改字不值得全面建立模型；生产项目的断点应由真实内容而非这一个 540px 决定。','params':'本地断点 540px、参考宽 760px、正文最大高 300px，均为演示约束。MUST 在目标宽度与长文案下检查主操作；SHOULD 根据任务稳定性而非单张截图相似度验收。','test':'切换宽度 280/540/760 与长短内容，实际点击保存、导航，滚动正文；在 390px 触屏和键盘下检查可见矩形、焦点与状态。对照反例的裁切位置，不把固定稿截图好看当成通过。','head':['静态稿没有说完的事情','先保住任务约束，再还原形状','把宽度、内容和输入方式变成变量','固定宽度为什么只在一个环境成立']},
{'title':'一致的是含义，不是同一条曲线','scene':'两个同类设置入口如果一个淡入、另一个大幅弹跳，用户需要重新学习；但把普通选中和错误全都做成同一种弹跳，也会丢掉语义。','reason':'按 disclosure、selection、error 三种角色组织参数。同类设置面板共享开合动作，Tabs 使用轻量选中反馈，错误保留文字、边线与短横向反馈。不同角色可以共享某些参数，但不强制相同曲线和时长。','implementation':'semanticMotion 是可读的角色表。开合存在真实显示/隐藏状态，退出完成后才移除可见内容；再次打开取消旧退出，避免动画末尾误隐藏。选中切换不改变错误状态，表单提交实际检查本地输入。reduced-motion 保留状态、文案和可见层级，跳过动画。','avoid':'反例对同一组操作统一套 1000ms 的旋转、缩放和回弹。文字仍能说明错误，但运动本身无法区分普通选中与校验提醒，还增加了重复操作的视觉负担。','limits':'语义角色是工程整理，不是源文章的完整组件规范。对距离、对象尺寸和频率仍应重新取舍；不能复制这三个数字后就认为跨组件一致性已经成立。','params':'disclosure 180ms ease-out 类曲线，selection 140ms，error 180ms ±5px，均为本地值。MUST 将错误保持为可读状态；SHOULD 复用同义角色；MAY 在不同尺寸或频率下调整时长。','test':'两个面板分别开合并快速反向，核对相同参数；切 Tabs，再提交空标题，比较选中与错误反馈；输入标题再次检查，确认错误清理。减少动态下重做全部状态路径。','head':['先给状态分组','把角色表落实到不同组件','退出与反向也属于运动语言','全组件同一弹跳的反例']},
{'title':'一次只动一根旋钮，才知道差异来自哪里','scene':'把动量、阻尼和回弹一起改完，再说“手感好了”，很难知道该保留哪一个改变。转盘需要从模糊感受走向可归因的实验。','reason':'这里提供真实可拖动转盘和单变量参数面板。选定本轮变量后，其余参数恢复基准；先保存基准，再以相同方向与速度操作，对照预测落点、最终选中和实际轨迹。变量切换不会偷偷保留其他未记录的改动。','implementation':'Rotor.jsx 是三个知识单元共用的可迁移引擎：Pointer Events 记录实际位移和时间，rAF 画角度，松手才更新记录。实验页持有基准、轮次与人工观察。每条记录带参数、输入类型、端点、轨迹采样和重抓标识。最近运行可下载真实 JSON，不把合成轨迹当作实测。','avoid':'反例提供“同时改变多个参数”，一键改变动量、阻尼、最大距离和回弹，显示变化字段。转盘确实受这些新值影响，但单次结果不能支持某个参数改善体验的结论。','limits':'同一操作者两次手势也不完全相同，所以记录速度和轨迹，不宣称已经完成用户实验或偏好统计。实验台不是精确数值选择器，业务使用前需验证误选成本。','params':'本地默认 power=220ms、damping=24、maxDistance=240deg、rebound=.2、sensitivity=.25deg/px。原文为不同视觉转盘给出过其他值；不将这些局部参数冒充原作者数据。','test':'用同样慢拖与快甩建立基线；只改一个主要参数，重放并记录人工观察。核对 panel 数字、下载参数和实际终点一致。动画中重抓、指针取消、键盘逐项和重新开始都要实际操作。','head':['别让多个变量一起解释结果','把一次比较变成可记录的实验','引擎和实验日志分工','多参数改变为何无法归因']},
{'title':'松手之后走多远，要看刚才有多快','scene':'慢慢挪一点，是在细看；快速甩动，则可能是在扫过一组作品。若两者都固定滑动三项，手势意图就失去意义。','reason':'在最近约 100ms 的真实指针样本中计算角速度，单位统一为 deg/ms，再乘以以 ms 表示的惯性系数得到角距离。预测位置先限幅，再吸附到 30deg 的可选停点。精确选择模式最多额外一项，避免高速跨过多个目标。','implementation':'直接映射敏感度为 .25deg/px。释放停顿超过 110ms 时速度视为零，避免久停后仍继承陈旧速度。正在收尾时，新指针先取消 rAF，接手 angle ref 中当前已绘制角度，不跳回上次目标。速度、预测、距离和最终值在同一条真实运行记录里。','avoid':'反例无论快慢都固定增加 90deg，精确模式也不限制；重抓时主动跳到旧目标。这些差异来自实际算法分支，不是伪造对比数据。','limits':'源文章写过 power=.35，但当前资料没有让它与本案例 deg/ms 的系数建立可确认等价单位。这里只标明其来源，不挪用为本地默认值。高误选成本的精确输入宜使用离散控件，不把惯性变成强制交互。','params':'本地系数 0–800ms，默认 220ms；最大惯性 240deg，吸附步长 30deg。MUST 在速度与系数之间统一单位；MUST 重抓当前角度；SHOULD 按任务限制惯性距离。','test':'相同拖动距离下慢拖和快甩，比较测得速度与惯性距离；系数设为零，确认无额外惯性；精确模式限制到 30deg 内；收尾未完重抓，核对前后角度连续。反例应显示固定距离及重抓跳变。','head':['慢拖与快甩表达不同意图','先把时间单位说清楚','预测、限幅、吸附与重抓','固定三项并不理解释放速度']},
{'title':'回弹是一句确认，不应变成拦路动作','scene':'逐项确认作品时，轻微收束可以提醒“已经对齐”；快速刷选时，每次都长时间摇摆就会增加摩擦。更强的弹性不天然等于更好的反馈。','reason':'提供无回弹、轻度回弹与强回弹实验，另外选择单次或快速连续使用。推荐的高频分支将回弹设为零，仍然吸附到明确停点。轻度确认用小幅欠阻尼收尾，入口与键盘操作始终不禁用。','implementation':'共享 Rotor 引擎中弹簧为本地质量归一化模型，记录真实轨迹，不声称模拟某一真实物体。新手势先 cancelAnimationFrame；按钮连续选择重定向当前动画，而不是排队等待全部完成。reduced-motion 直接到停点，仍更新选中与记录。','avoid':'反例将阻尼降到 9、回弹置 1，在高频模式仍保持大幅摆动。快速点击后可以观察更长的收尾轨迹；但本例也不把按钮锁死，明确区分“视觉拖沓”与“输入无法继续”。','limits':'适用于需要可见落点确认的浏览选择。精确数字输入、减少动态或高频扫描不应强加回弹。稳定性阈值与 3500ms 上限是本地保护，不能冒充原始资料给出的弹簧参数。','params':'本地 stiffness=180、默认 damping=24，light=.2，strong=.9；高频推荐 rebound=0。MUST 允许中断与重抓；SHOULD 在频率和任务需要下控制确认强度。','test':'分别体验正常吸附、轻度与强回弹，再快速连续下一项；在收尾中重新抓取，确认角度不跳；单次慢拖观察确认、取消指针和键盘方向键；减少动态时确认没有持续帧动画。','head':['让确认服务下一次操作','强度和频率需要一起判断','中断先于新一轮收尾','过度回弹究竟拖慢什么']}
]
flags=['unmanaged','inherited','layoutShift','fixedCoordinates','vague','fixedWidth','confused','confounded','fixedTravel','excessive'];libs=[['@radix-ui/react-dialog'],['@radix-ui/react-dialog'],[],['@floating-ui/react'],[],[],[],[],[],[]]
for offset,k in enumerate(raw['knowledge'][10:20]):
 base=f"knowledge/{plural[k['kind']]}/{k['id'].split('/')[1]}";folder=r/base;note=notes[offset];(folder/'references').mkdir(exist_ok=True)
 original=index[10+offset];m={**original,'manifestPath':base+'/manifest.json','rulePath':base+'/rule.md','implementationStatus':'IMPLEMENTED','demoVerificationStatus':'IMPLEMENTED','recommendedExamples':[],'avoidExamples':[],'comparisonExamples':[],'implementationFiles':[base+'/implementation/Component.jsx',base+'/implementation/styles.css',base+'/implementation/usage-example.jsx'],'libraries':[{'name':x,'usageStatus':'INTEGRATED','registryPath':'catalog/library-registry.json'} for x in libs[offset]],'supportedFrameworks':['React 19','modern CSS'],'verificationEvidence':[],'parameters':{},'schemaPath':'schemas/knowledge-unit.schema.json'}
 if offset==7:m['implementationFiles']+= [base+'/implementation/Rotor.jsx',base+'/implementation/rotor.css']
 if offset in [8,9]:m['implementationDependencies']=[{'knowledgeId':'pattern/map-wxad-bm-3','files':['knowledge/patterns/map-wxad-bm-3/implementation/Rotor.jsx','knowledge/patterns/map-wxad-bm-3/implementation/rotor.css'],'reason':'共享真实输入、轨迹与中断机制，不合并独立知识 ID。'}]
 m['sharedStyleDependencies']=['knowledge/shared/phase-two.css']
 for variant,key in [('recommended','recommendedExamples'),('avoid','avoidExamples'),('comparison','comparisonExamples')]:
  p=folder/'examples'/variant;p.mkdir(parents=True,exist_ok=True);eid=k['id']+'/'+variant
  (p/'index.html').write_text(f'<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.svg"><title>{k["name"]} · {variant}</title></head><body data-unit="{k["id"]}" data-variant="{variant}"><div id="root"></div><script type="module" src="/demo-lab/src/example.jsx"></script></body></html>')
  if variant=='comparison':source="import React from 'react';\nimport Recommended from '../recommended/Demo.jsx';\nimport Avoid from '../avoid/Demo.jsx';\nexport default function Comparison(){return <div className='comparison-grid'><section><h2>推荐实现</h2><Recommended/></section><section><h2>反面实现</h2><Avoid/></section></div>}\n"
  else:source="import React from 'react';\nimport Component from '../../implementation/Component.jsx';\nexport default function Demo(){return <Component "+(flags[offset]+"={true}" if variant=='avoid' else '')+"/>}\n"
  (p/'Demo.jsx').write_text(source);ex={'id':eid,'knowledgeId':k['id'],'variant':variant,'path':base+'/examples/'+variant+'/index.html','sourcePath':base+'/examples/'+variant+'/Demo.jsx','description':note['avoid'] if variant=='avoid' else note['reason'] if variant=='recommended' else '相同任务、内容与输入方式的实际对照'};m[key].append(ex);registry.append(ex)
 (folder/'implementation/usage-example.jsx').write_text("import React from 'react';\nimport Component from './Component.jsx';\n// 保留 manifest 所列依赖和共享 CSS。反例开关仅用于教学，不在业务打开。\nexport default function Usage(){return <Component/>}\n")
 (folder/'references/sources.json').write_text(json.dumps({'originalRecord':k,'original':k['sourceReferences'],'thirdPartyLibraries':[l for l in libraries if l['name'] in libs[offset]],'engineeringNotes':'原始证据与 review 保留。具体 UI、算法保护边界和验收阈值除明确标注外均为本地工程推导。','accessNotes':'本次已打开对应公开文章或官方源码。facing-agents-and-designers 本次仍无可读取全文，保留原定位并注明待复核。' if offset==4 else '公开文章及 API/源码核验见 reports/phase-2-source-checks.json。'},ensure_ascii=False,indent=2))
 article=f'''# {k['name']}

{note['title']}。

> 原始证据 {k['evidenceLevel']}；规则审核 {k['review']['status']}。示例和参数属于本次工程整理，运行验证不等于原则已获人工批准。

## {note['head'][0]}

{note['scene']}

## {note['head'][1]}

{note['reason']}

对应 Example `{k['id']}/recommended`：[推荐页面](examples/recommended/index.html)，本地路径 `{base}/examples/recommended/index.html`。推荐不是一张截图：它包含实际状态、输入路径与可中断行为。

## {note['head'][2]}

{note['implementation']}

代码见 [Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css) 和 [迁移用法](implementation/usage-example.jsx)。工作台参数控制与业务组件保持分工；需要共享引擎的单元在 manifest 中列出 implementationDependencies，不把隐藏依赖留给迁移者猜测。

## {note['head'][3]}

{note['avoid']}

对应 Example `{k['id']}/avoid`：[真实反例](examples/avoid/index.html)，路径 `{base}/examples/avoid/index.html`。对照 Example `{k['id']}/comparison`：[并排运行](examples/comparison/index.html)。同样内容和起始条件有助于隔离变量，不应用一份缺少功能的页面冒充对照。

## 参数、状态与规则强度

{note['params']}

MUST：规则提到的输入、释放、关闭或状态切换必须能在上述 Recommended 中实际操作；对应源码 `{base}/implementation/Component.jsx`。反例中描述的具体问题，必须能在 `{k['id']}/avoid` 上重现。

SHOULD：默认采用推荐的任务取舍；偏离时记录实际意图、条件、改变的行为与同路径验证。对应 `{k['id']}/comparison`。不要把本地色值、毫秒数和物理参数写成跨项目的绝对审美。

MAY：使用工作台的重放与独立页面入口，或在组件已公开的参数范围内比较变体。它们作用于实际组件，不以静态参数标签代替行为。

## 按真实路径验收

{note['test']}

最终验收记录、截图与实际视频由 manifest 的 verificationEvidence 链接。没有执行的设备或场景保持未验证，不从代码存在、构建通过或截图好看推导交互正确。

## 适用边界和迁移提醒

{note['limits']}

这里的演示数据是明确的本地内容，不连接业务后端，不调用模型或供应商。保存、选择和反馈不产生外部回执。验证使用真实浏览器输入，不使用 fixture、mock 或 stub 替代组件行为。

## 原始关联与可追溯来源

'''
 related=[x for x in m['relatedKnowledge'] if x in {q['id'] for q in raw['knowledge']}]
 article+='\n'.join('- `'+x+'`：'+('已有完整单元。' if x in expected+[q['id'] for q in raw['knowledge'][:10]] else '只保留原始关联，本批不建设。') for x in related)+'\n\n'
 article+='\n'.join(f"- [{s['author']} · {s['section']}]({s['locator']})；原始核验方式 `{s['verification']}`。" for s in k['sourceReferences'])+'\n\n完整原始对象保存在 [sources.json](references/sources.json)。使用原创语言整理，不分发外部文章图片、视频或未授权商业代码。\n'
 if offset in [7,8,9]:article+='\n共享算法见 [Rotor.jsx](../../'+('patterns/map-wxad-bm-3' if offset in [8,9] else 'map-wxad-bm-3')+'/implementation/Rotor.jsx)。所有轨迹来自真实帧更新，源文章系数与本地单位不做未证实等同。\n' if offset in [8,9] else '\n[完整转盘引擎](implementation/Rotor.jsx) 与 [引擎样式](implementation/rotor.css) 属于迁移依赖；引擎计算连续角度，实验页负责单变量基准与人工观察。\n'
 (folder/'rule.md').write_text(article);(folder/'manifest.json').write_text(json.dumps(m,ensure_ascii=False,indent=2));index[10+offset]={key:m.get(key) for key in original}
(r/'catalog/knowledge-index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2));(r/'catalog/example-registry.json').write_text(json.dumps(registry,ensure_ascii=False,indent=2));(r/'catalog/build-batches.json').write_text(json.dumps([{'id':'phase-1','knowledgeIds':[k['id'] for k in raw['knowledge'][:10]],'authorization':'reports/source-audit.json'},{'id':'phase-2','knowledgeIds':expected,'authorization':'reports/phase-2-baseline.json'}],ensure_ascii=False,indent=2))
print('built 11–20; total',sum(bool(i['manifestPath']) for i in index),'units;',len(registry),'HTML examples')

import json,pathlib
root=pathlib.Path(__file__).resolve().parents[1];data=json.load(open(root/'catalog/original-data.json'));plural={'principle':'principles','pattern':'patterns','recipe':'recipes','technique':'techniques','interaction':'interactions','quality-rule':'quality-rules'}
# Each tuple is a distinct engineering note, not quoted source text.
notes=[
('先把“下一步”说清楚','同事打开项目简报，需要先判断是继续编辑还是发布。如果保存、预览、发布都是深色填充，页面会让每个动作同时争夺注意力。这个问题与按钮做得够不够大关系不大：任务没有被视觉编码出来。', '在工具栏中把发布作为当前任务的主动作，保存与预览保留文字形态；进入确认对话框后，再将确认发布设为该局部区域的主动作。两个区域处于不同任务阶段，不要求全页面永远只有一个填充按钮。相同字号下，用填充、字重和文字对比建立层级，避免通过夸大字号破坏工具栏节奏。','主按钮使用 #146451 背景和白字、650 字重；次操作使用透明背景和 #435159 文字、450 字重。这些是本地样例的工程参数，不是原作者的硬性配色规定。操作结果通过 status 更新；发布需要确认，取消保持草稿状态。','所有按钮同样填充、同样字重，用户只能逐字阅读才知道区别。反例保持相同文案、操作顺序和实际发布流程，以隔离视觉权重这一变量。','先保存、预览，再打开发布确认；分别取消与确认，检查状态和焦点归还。比较两个工具栏和两个 Dialog 操作区。','同等重要的模式选择不宜强加主次；危险动作不能仅因为重要就获得默认强调。示例只在本地更新状态，不证明真实业务发布成功。'),
('让变化有来处，也有去处','编辑标题后进入预览，用户需要确认眼前的是刚才那份文档。如果只是突然替换内容，步骤关系很弱；如果绕一圈再出现，动画又会抢过任务本身。', '本地示例把编辑、预览、完成放在同一任务容器中，标题作为同一个状态保留。向前时内容从右侧轻移入，返回时从左侧移入。步骤轨道同步标识当前位置。平移交代前后顺序，透明度帮助切换内容；既不制造假加载，也不等动画结束才接收下一次操作。','默认 220ms，可调 100–600ms；位移 16px；cubic-bezier(.2,.8,.2,1)。状态先更新，Web Animations API 只负责视觉插值。再次操作先取消旧动画，从新步骤呈现；减少动态时直接切换。','反例使用 1600ms 旋转和大幅缩放。它仍完成同一任务，但内容在阅读前经历无关轨迹。观察等待感而不是把转圈当作异步业务进度。','修改标题，前进、返回、完成、重新编辑；在动画未结束时反向操作。确认标题不丢失、步骤与内容一致、没有禁用输入等待动画。','适用于解释同一任务的阶段变化；高频瞬时入口通常更适合直接显示。这里只演示步骤和状态空间关系，不宣称覆盖所有功能动效。'),
('常用入口，要让人马上开始','每天反复打开搜索时，第一次觉得轻巧的入场动画会被反复累计。尤其是已经知道下一步要输入的人，看到内容仍在放大，会产生无谓等待感。', '第一次打开用短淡入交代新层，后续打开直接显示，同时保留明确的搜索标题、焦点和关闭路径。即时呈现并不意味着没有反馈：输入框聚焦、结果列表更新、空结果说明都在回应用户。打开次数属于当前组件实例，刷新或重放会重新计算。','首次入场 120ms，连续入场 0ms；对照组每次 900ms。Radix Dialog 管理焦点和 Escape。关键词状态在关闭后保留，允许重复打开继续检索。没有请求后端，因此这里的结果来自明确标注的本地内容列表。','每次打开都从小尺寸和低透明度开始，耗时 900ms。反例不通过伪造网络请求来制造等待，问题就是重复视觉过渡本身。','首次打开并输入“设计”，Esc 关闭后再次打开，检查关键词、焦点和次数；连续开合三次，读取实际 animation-duration，而不是只看计数文案。','适用于快捷搜索等反复打开的工作控件。首次使用需要解释空间关系的复杂流程，可以保留必要过渡。具体频率阈值没有原始统计证据，需要产品情境判断。'),
('别只在按钮孤岛里调 Token','一个圆角在按钮上看起来不错，放到输入框、卡片和紧凑工具栏里可能就变得不协调。孤立组件不能告诉你长文案、布局密度和多种容器是否仍然成立。','把项目设置作为最小真实页面：有标题、保存动作、名称输入、成员卡片和状态。圆角、间距、字体通过 CSS 变量传给这些对象，按钮变体可在填充和描边间切换。每次只改变一类变量，再观察完整任务路径，而不是同时动所有参数后凭印象判断。','圆角 0–24px，间距 8–28px，字体 16–20px。默认 8/16/16。变量只作用于样例子树，不污染工作台；设置状态是本地交互，刷新恢复默认。按钮变体不改变操作含义。','反例仅让孤立按钮接受 Token，其余输入框和卡片各自使用不同圆角、字体与密度。它并非“随机做丑”，而是具体展示局部调优没有传播到真实页面。','改变圆角、间距、字号和按钮变体；对照按钮、输入框、成员卡片，点击保存并编辑成员，观察整体布局和状态。390px 下重复调节，检查内容换行。','适用于主题治理和设计语言演进。局部点击失败、数据错乱应先定位原因，不能用全局 Token 变更替代修复。样例不覆盖真实产品的全部内容长度或语言。'),
('抽屉也是一个承载层','在原页面旁打开项目设置时，面板既属于当前项目，又需要一个独立的编辑空间。完全贴边、无分隔的同色区域容易让人误以为仍在操作背景页面。','右侧面板与视口四周保留 16px，面板上方保持清晰边界，遮罩降低背景的竞争而不抹掉上下文。内部使用标题、可滚动正文和固定操作区，让较长设置表单拥有稳定的保存与关闭入口。桌面窄侧栏适合该子流程；移动端保留可用宽度。','宽度 min(480px, 100vw - 32px)，边距 16px，圆角 20px；遮罩 alpha .32。使用 Vaul direction=right，继承焦点管理和关闭路径。本地保存状态保持在组件实例内。动画参数沿 Vaul 1.1.2，不将它伪装成源文章的固定要求。','反例移除间距、遮罩、阴影及边界，让面板贴在原页面上。内容与动作保持一致，可比较空间层级，而不是拿缺功能页面作对照。','打开、滚动至底部、保存、关闭；再次打开后 Esc；检查焦点返回触发器。比较桌面与 390px 的边距、内容承载和背景可辨认程度。','适用于完整设置等子流程；短反馈可优先评估就地提示。Vaul 上游不再积极维护，生产迁移应重新评估；本次仅固定版本研究，不保证所有浏览器表现。'),
('通知堆起来之后，还要读得到','连续保存会产生多条反馈。如果每条都挤在相同位置，前面的操作结果会被遮住；如果全部平铺，又可能挡住整个工作区。','使用 Sonner 的稳定 ID、堆叠位置与缩放；悬停展开以读取实际高度不同的通知，按钮展开为触屏提供同等路径。每条通知有撤销动作和关闭按钮，可左右拖走。自动关闭不是读完保证：重要信息仍应保留在原任务里。','默认 5000ms，可调 1000–10000ms，最多可见 4 条；bottom-right；展开间距交给实际组件布局。pauseWhenPageIsHidden 开启，悬停暂停由库实现。撤销只更新本地说明，不能当成真实业务回滚凭证。','反例把全部通知绝对定位到同一坐标，不按动态高度累计间距，也不给悬停展开与自动退出。连续添加长短文案，可以实际看到遮挡及删除后突然露出旧项。','连续添加四条，悬停展开、点击收起、撤销、单项关闭和拖走；等到自动关闭；隐藏页面后确认暂停，再恢复。记录可见数量、状态与截图。','适用于非阻塞反馈；不可用于必须确认的错误或唯一持久记录。关闭计时、读屏播报和实际移动设备手势仍要按产品要求测量。'),
('让同组目标的反馈连续起来','指针在相邻同级目标之间快速扫过，三个独立背景会轮流淡入淡出。用户正在扫一组对象，视觉反馈却像不断离开旧空间、进入新空间。','显式分组中只放一层共享背景，目标位置变化时移动背景层，按钮本身不改尺寸。初次移入根据左右方向偏移 4px，随后跨项连续移动。按钮与卡片的点击状态保留独立勾选；Tabs 的选中由激活状态决定，悬停另一项不会悄悄切换页面。','背景跨项 180ms，初次 scale(.98)；卡片不放大内容。ResizeObserver 监听容器尺寸变化；几何测量在目标改变时执行，CSS 插值其余帧。pointer-events:none 保证背景不拦截操作。键盘焦点与触屏点击均可访问。','反例对每一项独立重播 500ms 淡入，跨项存在重新出现的断裂。选中标记仍保留，因此可将瞬时 Hover 与持久选中分开观察。','空白进入第一项，跨至第二项、立即返回、离开整组；选择 A 后悬停 B；键盘逐项聚焦、Esc，Tabs 左右方向键；触屏点击卡片和标签。','只适用于语义同组目标。危险按钮、独立卡片、主次混排不应仅因 DOM 同父级就共享反馈。这里实现是原生几何层，不声称复刻作者的完整 Springen 组件。'),
('一条手势只能有一个当前主人','内容里向下拖可能是在回看列表，也可能是在关闭抽屉。若不看滚动祖先和边界就移动面板，惯性到顶时尤其容易误关，用户会丢掉阅读位置。','采用 Vaul 的滚动仲裁，不重新实现手势识别。正文是独立滚动区，把手是明确的拖动入口；内容未到顶时保持滚动归属。停靠点 .55 与 .9 让面板能在半屏与展开之间稳定落位，同时保留显式关闭按钮。','scrollLockTimeout=500ms，停靠点占视口 .55/.9。closeThreshold=.25 是非停靠模式的距离比例参数；有 snapPoints 时释放走停靠算法，不能声称该参数直接控制每次关闭。安装源码中快速释放分支速度阈值为 .4px/ms；此处不将内部常量暴露成虚假的可调 API。','反例在正文滚动回到 0 或触摸移动时立即关闭，明确制造“滚动被当成退出”的冲突。把手、内容和关闭按钮仍存在，方便对比同一阅读动作。','打开后滚动正文，回到顶，等待冷却再拖；把手短距离慢放、长距离慢放、短距离快甩、向上拖至另一档、手势取消、反复打开与 Esc。移动触摸路径另外记录。','适用于可容忍关闭的移动浏览流程；未保存内容必须另行设计退出保护。真实 iOS 惯性、系统软键盘和辅助技术需要真机复验，Chromium 触摸模拟不能替代它们。'),
('从哪里打开，就交代哪里','同一项目有多个入口时，中心缩放虽然简单，却不能表达这次详情属于刚才哪个动作。触发起点是可以在很低成本下保留下来的空间线索。','指针激活时记录 clientX/clientY；键盘激活用触发器矩形中心。打开后测量 Dialog 矩形，将视口坐标减去矩形左上角得到局部 transform-origin。尺寸只测量一次，后续用 transform 和 opacity 插值。关闭时将焦点归还实际入口。','起始 scale(.8)，默认 220ms，可调 100–600ms；最终 scale(1)、opacity=1。Radix 负责焦点陷阱、标题关联、Esc。减少动态时不调用 animate，直接呈现完整对话框。选择 .8 来自原始记录，时长和缓动是本地推导。','反例不管点击位置，都从内容中心缩放。内容、对话框最终位置、触发按钮和持续时间保持一致，仅改变空间来源。','从左、中、右按钮打开，比较 transform-origin；用 Tab+Enter 打开，检查输入焦点和 Esc 返回；快速开合；切换 reduced-motion，确认没有正在运行的缩放动画。','适用于需要保留归属的详情或确认。不能为遵循起点把 Dialog 推到视口外；此例只改变缩放原点，不改变最终居中布局。跨窗口触发、连续拖动触发不在此例范围。'),
('把会动的背景和文字分开','悬停填充看似只有一个颜色变化，实际经常在层叠、裁切和布局上出错：背景盖住标题，按钮越悬停越大，或伪元素从错误方向退出。','按钮建立 isolation 上下文，overflow:hidden 裁切背景，::before 作为单独背景层，文字处在可见前景。默认深色背景和白字；悬停或键盘聚焦时背景向上移开，露出浅色底并切换深色文字。用显式预览按钮让触屏也能观察该状态，但原按钮始终可直接激活。','translateY(0) 到 translateY(-101%)；默认 300ms，可调 100–600ms；cubic-bezier(.7,0,.2,1)。不通过 padding 或宽高完成推荐动画，减少动态时 transition:none，点击计数仍生效。','反例把背景置于文字上层，向右移动且改变 padding。结果是局部文字被覆盖、按钮宽高变化推动相邻内容，这些问题可在同一行的前后标签上直接观察。','先移入、移出，再键盘 Focus；打开触屏预览并实际激活按钮。比较前后边界框和伪元素 transform；reduced-motion 下检查状态仍可达。','适用于单按钮轻量反馈。共享组背景应参考 hover-fill；两条 ID 保留独立。实现为原创 CSS，参考 Codrops 指定 commit 的公开示例，不分发外部图片或商业资源。')]
flag=['equalWeight','decorative','repeatedEntrance','isolated','flat','broken','independent','conflict','fixedOrigin','broken']
libs=[['@radix-ui/react-dialog'],[],['@radix-ui/react-dialog'],[],['vaul'],['sonner'],[],['vaul'],['@radix-ui/react-dialog'],[]]
examples=[];index=[]
for i,k in enumerate(data['knowledge']):
 rel=[r['to'] if r['from']==k['id'] else r['from'] for r in data['relations'] if (r['from']==k['id'] or r['to']==k['id'])]; base=f"knowledge/{plural[k['kind']]}/{k['id'].split('/')[1]}"
 entry={'id':k['id'],'name':k['name'],'kind':k['kind'],'category':plural[k['kind']],'componentTypes':k.get('componentTypes',[]),'relatedKnowledge':rel,'sourceReferences':k['sourceReferences'],'evidenceLevel':k['evidenceLevel'],'reviewStatus':k['review']['status'],'implementationStatus':'NOT_IMPLEMENTED','demoVerificationStatus':'NOT_IMPLEMENTED','manifestPath':None,'rulePath':None,'summary':k.get('description',k.get('behavior',''))}
 if i>=10:index.append(entry);continue
 p=root/base;(p/'references').mkdir(exist_ok=True);(p/'references/sources.json').write_text(json.dumps({'original':k['sourceReferences'],'originalRecord':k,'engineeringNotes':'rule.md 中实现、约束和参数若无明确原始定位，均为本次工程推导；不改写原始审核等级。','thirdPartyLibraries':libs[i]},ensure_ascii=False,indent=2))
 manifest={**entry,'implementationStatus':'IMPLEMENTED','demoVerificationStatus':'IMPLEMENTED','manifestPath':base+'/manifest.json','rulePath':base+'/rule.md','recommendedExamples':[],'avoidExamples':[],'comparisonExamples':[],'implementationFiles':[base+'/implementation/Component.jsx',base+'/implementation/styles.css',base+'/implementation/usage-example.jsx'],'libraries':[{'name':l,'usageStatus':'INTEGRATED','registryPath':'catalog/library-registry.json'} for l in libs[i]],'supportedFrameworks':['React 19','modern CSS'],'verificationEvidence':[],'parameters':{'duration':{'default':5000 if i==5 else 300 if i==9 else 220,'unit':'ms','scope':'本地示例参数；仅动效/Toast组件使用'}} if i in [1,5,8,9] else {}}
 (p/'implementation/usage-example.jsx').write_text("import React from 'react';\nimport Component from './Component.jsx';\n// 复制时保留 styles.css，并安装 manifest 中 INTEGRATED 依赖。\nexport default function Usage(){ return <Component/>; }\n")
 for variant,key in [('recommended','recommendedExamples'),('avoid','avoidExamples'),('comparison','comparisonExamples')]:
  folder=p/'examples'/variant;folder.mkdir(parents=True,exist_ok=True);eid=k['id']+'/'+variant
  html=f'<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{k["name"]} · {variant}</title></head><body data-unit="{k["id"]}" data-variant="{variant}"><div id="root"></div><script type="module" src="/demo-lab/src/example.jsx"></script></body></html>'
  (folder/'index.html').write_text(html)
  if variant=='comparison':code="import React from 'react';\nimport Good from '../recommended/Demo.jsx';\nimport Bad from '../avoid/Demo.jsx';\nexport default function Comparison(props){return <div className='comparison-grid'><section><h2>推荐实现</h2><Good {...props}/></section><section><h2>反面实现</h2><Bad {...props}/></section></div>}\n"
  else:code="import React from 'react';\nimport Component from '../../implementation/Component.jsx';\nexport default function Demo(props){return <Component {...props} "+(flag[i]+"={true}" if variant=='avoid' else '')+"/>}\n"
  (folder/'Demo.jsx').write_text(code);ex={'id':eid,'knowledgeId':k['id'],'variant':variant,'path':base+'/examples/'+variant+'/index.html','sourcePath':base+'/examples/'+variant+'/Demo.jsx','description':notes[i][2] if variant=='recommended' else notes[i][4] if variant=='avoid' else '相同内容和操作入口的推荐/反例并排对照'};manifest[key].append(ex);examples.append(ex)
 n=notes[i];related=[r for r in rel if r in [x['id'] for x in data['knowledge']]]
 article=f'''# {k['name']}

{n[0]}。

> 原始证据：{k['evidenceLevel']}。规则审核：{k['review']['status']}。以下实现策略与验收方法为本次工程整理，不代表人工审批，也不代表原作者承诺。

## 真实问题从哪里来

{n[1]}

## 在这个案例里怎么取舍

{n[2]}

推荐入口：Example `{k['id']}/recommended`，[{base}/examples/recommended/index.html](examples/recommended/index.html)。反面入口：Example `{k['id']}/avoid`，[本地反例](examples/avoid/index.html)。[并排对照](examples/comparison/index.html) 对应 `{k['id']}/comparison`。这些页面共用业务内容，但分别展示正确行为和有意保留的问题；反例不是生产建议。

## 实现与参数

{n[3]}

源码：[Component.jsx](implementation/Component.jsx)、[styles.css](implementation/styles.css)、[迁移入口](implementation/usage-example.jsx)。示例入口只负责传参，交互状态由组件持有；重放会重新挂载当前案例。迁移时先确认容器、主题和依赖版本，不要把工作台的参数调节面板带进业务组件。

## 反例要看什么

{n[4]}

## 可执行的规则

- MUST：推荐页面执行本节验收路径时，保持操作结果与可见状态一致。对照 `{k['id']}/recommended`；源码路径 `{base}/implementation/Component.jsx`。
- SHOULD：默认使用推荐策略与上述参数；偏离时记录业务原因和相同操作的验证结果。对照 `{k['id']}/comparison`；路径 `{base}/examples/comparison/index.html`。
- MUST：不要把本节反例中的具体问题带入推荐实现。对照 `{k['id']}/avoid`；路径 `{base}/examples/avoid/Demo.jsx`。
- MAY：调节工作台中已暴露的参数或重放案例，帮助区分状态与动效。参数范围以此文章和实际控件为准；对应 `{k['id']}/recommended`。

这里的 MUST 用于交互与证据完整性；设计偏好通常采用 SHOULD，不应把一组演示色值、圆角或毫秒数当成所有产品的强制规范。

## 怎样验收

{n[5]}

先打开推荐页，再在相同视口、相同内容下打开反例页。使用鼠标操作后再用键盘重复主要路径；动画场景在减少动态设置下重验。截图只能证明某一时刻的视觉状态，连续行为需要结合浏览器实际操作记录。测试结果由 manifest 的 verificationEvidence 链接，未执行项不能从“页面能打开”推定通过。

## 边界、限制与迁移成本

{n[6]}

原始文章、库和本地实现承担不同职责：来源解释设计语境，第三方库提供已存在的基础机制，本地组件给出本次可运行的选择。安装依赖不等于验收通过，浏览器交互通过也不等于规则已获人工批准。该案例的文案与数据为本地演示内容，不用于替代供应商或模型行为；本功能不依赖此类外部服务。

## 相关知识与来源

'''+'\n'.join('- `'+r+'`'+('：本批已建设。' if r in [x['id'] for x in data['knowledge'][:10]] else '：仅保留原始关联，本批未建设。') for r in dict.fromkeys(related))+ '\n\n'+ '\n'.join(f"- [{s['author']} · {s['section']}]({s['locator']})，原始核验方式 `{s['verification']}`。" for s in k['sourceReferences'])+ '\n\n来源原始对象与字段证据见 [sources.json](references/sources.json)。文章内容为原创整理，未获得文章再分发授权的资料只保留引用与定位。\n'
 (p/'rule.md').write_text(article);(p/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2));index.append({key:manifest.get(key) for key in entry})
(root/'catalog/knowledge-index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2));(root/'catalog/example-registry.json').write_text(json.dumps(examples,ensure_ascii=False,indent=2));print('created',sum(x['implementationStatus']=='IMPLEMENTED' for x in index),'units;',len(index),'index records;',len(examples),'examples')

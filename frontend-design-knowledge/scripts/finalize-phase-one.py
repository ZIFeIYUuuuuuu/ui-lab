import pathlib,json,hashlib,collections,datetime
root=pathlib.Path(__file__).resolve().parents[1]
read=lambda p:json.loads((root/p).read_text())
write=lambda p,d:(root/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
runs=['reports/browser-results.json','reports/extended-results.json','reports/final-surface-results.json','reports/drawer-regression-results.json','reports/threshold-results.json'];combined={}
for run in runs:
 data=read(run)
 for r in data['results']:combined[(r['knowledgeId'],r['scenario'])]={**r,'sourceReport':run}
results=list(combined.values());assert not any(r['status']=='FAIL' for r in results), '有尚未处理的真实失败，不能生成通过状态'
summary={'date':'2026-12-01','browser':read(runs[0])['browser'],'inputMethods':['Chromium mouse','keyboard','CDP native touch'],'fixtures':False,'results':results,'counts':dict(collections.Counter(r['status'] for r in results))};write('reports/acceptance-results.json',summary)
idx=read('catalog/knowledge-index.json');rows=[]
for entry in idx:
 if not entry['manifestPath']:continue
 p=entry['manifestPath'];m=read(p);slug=m['id'].replace('/','--');folder='reports/evidence/'+slug
 unitResults=[r for r in results if r['knowledgeId']==m['id']];assert len(unitResults)>=4
 state='DEMO_VERIFIED' if any(r['status']!='PASS' for r in unitResults) else 'VERIFIED'
 hashes={f:hashlib.sha256((root/f).read_bytes()).hexdigest() for f in m['implementationFiles']}
 write(folder+'/results.json',{'knowledgeId':m['id'],'browser':summary['browser'],'implementationHashes':hashes,'state':state,'results':unitResults,'limitations':['Chromium 验收不等同真机、读屏或跨浏览器验证。']})
 evidence=[{'label':'真实 Chromium 验收记录与源码哈希','path':folder+'/results.json'}]
 for variant in ['recommended','avoid','comparison']:
  assert (root/(folder+'/'+variant+'.png')).exists();evidence.append({'label':variant+' 实际页面截图','path':folder+'/'+variant+'.png'})
 assert (root/(folder+'/interaction.webm')).exists();evidence.append({'label':'真实浏览器连续操作录屏','path':folder+'/interaction.webm'})
 
 if m['id']=='interaction/drawer-dismiss':
  for suffix,label in [('comparison-thresholds.png','独立距离阈值对照'),('threshold-15.png','15% 阈值慢拖后的关闭状态'),('threshold-65.png','65% 阈值慢拖后的复位状态'),('thresholds.webm','距离阈值真实操作录屏')]:
   assert (root/(folder+'/'+suffix)).exists();evidence.append({'label':label,'path':folder+'/'+suffix})
 m['verificationEvidence']=evidence;m['implementationStatus']='IMPLEMENTED';m['demoVerificationStatus']=state;m['lastVerifiedAt']='2026-12-01';write(p,m);entry['demoVerificationStatus']=state;entry['implementationStatus']='IMPLEMENTED'
 rows.append(m)
write('catalog/knowledge-index.json',idx)
registry=read('catalog/library-registry.json')
for lib in registry:lib['status']='INTEGRATED_CHROMIUM_VERIFIED_WITH_GAP' if lib['name']=='sonner' else 'INTEGRATED_CHROMIUM_VERIFIED';lib['verificationReport']='reports/acceptance-results.json'
write('catalog/library-registry.json',registry)
for m in rows:
 p=m['rulePath'].replace('rule.md','references/sources.json');ref=read(p);ref['thirdPartyLibraries']=[l for l in registry if any(x['name']==l['name'] for x in m['libraries'])];write(p,ref)
audit=read('reports/source-audit.json');current=hashlib.sha256(pathlib.Path(audit['path']).read_bytes()).hexdigest();assert current==audit['sha256']
filelist=list((root/'knowledge').glob('**/manifest.json'));assert len(filelist)==len(audit['firstBatch']);assert [m['id'] for m in rows]==audit['firstBatch']
report='''# 第一批知识资产验收报告

日期：2026-12-01。交付位置：`/Users/zifeiyu/Desktop/ui-lab`。本批已建设原始数组前 10 条独立知识单元、31 个真实 HTML 示例入口，并完成可执行的 Chromium 验收。**结论为带一项环境阻塞的交付：54 项不同场景 PASS，1 项 NOT_TESTED；没有把后台隐藏计时标为已通过。** 9 个单元的本地矩阵为 VERIFIED，Toast 为 DEMO_VERIFIED。所有原始规则的 review.status 仍为 pending，等待人工审核。

## 交付范围

全量原始数据有 156 条知识、398 条关联、42 篇文章、1 本书与 4 个来源。完整读取并审计了各顶层集合及各类字段，结构审计见 [source-audit.json](source-audit.json)。[全量索引](../catalog/knowledge-index.json) 保留 156 条，未建设的 146 条为 NOT_IMPLEMENTED，没有文章、案例或占位知识单元。

每个已建设单元均有 rule.md、manifest.json、references/sources.json、recommended / avoid / comparison 的 HTML 和 React 入口、生产组件、CSS 与迁移用法。文章分别解释问题、取舍、实现、参数、状态、适用边界及验收；推荐和反例都有明确 Example ID 和本地路径。复杂同组 Hover 另含按钮、卡片与 Tabs 三个实际操作区；Token 案例为可调的完整设置页。没有实现 Skill、Agent、自动注入、CI 门禁或下一批知识。

## 知识交付清单

所有路径相对于仓库根，以下链接可直接定位资产。源码列中的目录还包含 styles.css 与 usage-example.jsx。

| 原始 ID / 名称 | 规则与元数据 | 推荐 / 反例 / 对照 | 可迁移源码 | 实际交互依赖 | 本地验收 |
|---|---|---|---|---|---|
'''
for m in rows:
 def link(label,p):return f'[{label}](../{p})'
 report+=f"| `{m['id']}`<br>{m['name']} | {link('rule',m['rulePath'])} · {link('manifest',m['manifestPath'])} | "+' / '.join(link(label,m[key][0]['path']) for label,key in [('推荐','recommendedExamples'),('反例','avoidExamples'),('对照','comparisonExamples')])+(' · '+link('阈值对照',m['comparisonExamples'][1]['path']) if len(m['comparisonExamples'])>1 else '')+f" | {link('Component.jsx',m['implementationFiles'][0])} | "+(', '.join(l['name'] for l in m['libraries']) or '原生 CSS / Web API')+f" | {m['demoVerificationStatus']}；{link('记录',m['verificationEvidence'][0]['path'])} |\n"
report+='''
## 开源库核验

| 库 | 实际固定版本 | License / GitHub | 对应知识与使用文件 | 结论 |
|---|---|---|---|---|
'''
for l in registry:
 usage='；'.join('`'+u['knowledgeId']+'`：`'+u['path']+'`' for u in l['actualUsage']);report+=f"| {l['name']} | {l['version']} | [{l['license']}](../{l['licensePath']}) · [官方仓库]({l['github']}) | {usage} | {l['status']} |\n"
report+='''
[依赖注册表](../catalog/library-registry.json) 保存官方文档、实际版本、维护核验、License 与实际使用位置；[方案取舍](library-evaluation.md) 比较原生 CSS、WAAPI、专用组件库和未采用候选方案。Motion、GSAP、Base UI、React Aria 没有被标记为已集成。Vaul 官方 README 声明不再积极维护，本批固定其实际版本作为可运行参考，生产迁移需重新评估。Sonner 的最新提交查询被 GitHub API rate limit 阻止，未伪造日期；官方 README 与许可证已读取。全部安装包的许可文本汇总于 [THIRD_PARTY_NOTICES](../libraries/THIRD_PARTY_NOTICES.md)。

## 浏览器与测试结果

真实 Google Chrome / Chromium 158.0.8127.37；桌面 1440×1000，移动模拟 390×844，鼠标、键盘与 CDP 原生触摸。所有数据是明确的本地演示内容，本项目无业务后端、模型或供应商验证前提。**没有 fixture、mock、stub、固定模型输出或网络请求拦截。**

[最终合并矩阵](acceptance-results.json) 包含 54 个 PASS 和 1 个 NOT_TESTED。基础 43 项加扩展 6 项、收尾 4 项和独立距离阈值 1 项；最后另做 7 条修复回归记录，其中与已列场景同名者覆盖旧结果，不重复计算通过率。

- [完整静态产物浏览器记录](browser-results.json)：31 个推荐、反面和对照页面实际操作，10 个控制台检查，目录/源码/移动布局、Dialog reduced-motion、HoverFill 触屏。
- [扩展检查](extended-results.json)：通知计时、触屏展开、动态高度；真实触摸滚动、取消、慢放、快甩；焦点陷阱、重复关闭；减少动态；移动抽屉；后台隐藏计时。
- [收尾检查](final-surface-results.json)：抽屉间距命中遮罩、长内容回归；Toast 完全展开后无重叠；向上拖动停靠与长距离慢放；31 个 HTML 及文章、manifest、源码链接 HTTP 200。
- [独立阈值对照](threshold-results.json) 补充两个不同实际参数的同距慢放。
- [抽屉修复回归](drawer-regression-results.json)：修复后沿原始正面、反面、对照路径重验，并检查控制台及相关工作台路径。

### 场景矩阵

以下每行是实际执行的场景，不将打开页面等同于交互验收。每项含子步骤，精确的点击、断言和输入可读 scripts/verify-browser.mjs、verify-extended.mjs 与 verify-final-surface.mjs。

| Knowledge ID | 场景 | 结果 | 原始记录 |
|---|---|---|---|
'''
for r in results:report+=f"| `{r['knowledgeId']}` | {r['scenario']} | {r['status']} | [{pathlib.Path(r['sourceReport']).name}]({pathlib.Path(r['sourceReport']).name}) |\n"
report+='''
### 截图与录屏

每条单元的 manifest 均链接推荐、反面、对照截图、results.json 及 interaction.webm。视频由实际 Chromium 会话产生，没有使用外部图片、视频或合成画面代替操作。

- [桌面首页](evidence/home-desktop.png)、[详情页](evidence/detail-desktop.png)、[移动首页](evidence/home-mobile.png)。
- [悬浮抽屉打开](evidence/pattern--floating-drawer/recommended-open.png)、[Toast 完全展开](evidence/pattern--stacked-toast/recommended-expanded.png)。
- [触摸取消](evidence/drawer-touch-cancel.png)、[上拖与长距离慢放](evidence/interaction--drawer-dismiss/snap-after-long-release.png)、[触屏 HoverFill](evidence/touch-hover.png)。
- 其他关键 Dialog、Focus、滚动、快放截图在各 `evidence/<kind--slug>/` 目录。每条结果包含其实际实现文件 SHA-256，便于核对后续修改。

## 失败项与修复经过

保留首轮及后续原始失败记录，没有以最终成功覆盖历史文件：first-run-results.json / first-run.log、second-run-results.json / second-run.log、extended-first-run-results.json、extended-second-run-results.json、final-surface-first-results.json。测试脚本问题和产品问题分开处理。

1. 首页多个 iframe 并发加载触发 ERR_INSUFFICIENT_RESOURCES，改为同页复用实际组件，后续目录与各实例均无严重控制台错误。
2. 抽屉内容在高视口不足以滚动，补足长内容后沿原路径通过。某次收尾脚本读 wheel 后立即断言 0，是异步滚动尚未完成，改为等待真实 scrollTop 变化。
3. Toast 首轮悬停零高度定位容器，后续又试图悬停被遮挡的旧通知。核对几何与 elementFromPoint 后，以前项展开为真实路径；移动中的命中检查使用实际坐标与展开完成后矩形，未使用 force 点击。动态高度、撤销、关闭、拖走和展开无重叠均已通过。
4. 搜索 drawer 实际命中 3 条，其中包含 functional-motion 的组件范围；测试原预期 2 条与全量索引冲突，已据实际登记纠正。装饰旋转反例有意让目标持续运动，等待结束后验证任务状态；推荐例仍检查快速反向。
5. 开发热更新曾打断补充会话，错误记录显示元素 detached 与页面重新导航。其后全部收尾与补充验收移到稳定静态产物，不再边改源码边测同一页面。
6. Vaul 为贴边抽屉提供的 ::after 延伸层盖住悬浮间距。仅对本案例关闭该伪元素，实际右侧 5px 处命中遮罩，正面、反面和对照路径重验通过。
7. onDrag 每帧 setState 触发父树重渲染，导致拖动中 transform 不断重置为旧停靠值。排查证据 [修复前日志](snap-diagnosis.log) 与 [修复后日志](snap-after-fix.log)。移除调试读数的逐帧状态更新后，长距离慢放从高档 140px 顶部回落至低档 490px，原始鼠标和触摸路径均重验通过，没有改上游包。

第 8 条额外提供关闭停靠点后的独立阈值对照。相同 240px、约 1320ms 慢拖，在 .15 阈值关闭，在 .65 阈值保留；没有将任一数值直接定义为错误。真实输入记录见 threshold-results.json。

## 未验证、待确认与兼容性边界

- **Toast 后台隐藏暂停：NOT_TESTED。** 真实 headed Chrome 切换到别的标签页、最小化自有窗口后，document.visibilityState 仍为 visible，无法触发真实 document.hidden 分支。保留 pauseWhenPageIsHidden 实际配置与安装源码证据，未模拟 visibilitychange，也未将该分支写成 PASS。因而 Toast 保持 DEMO_VERIFIED，而非 VERIFIED。
- 原始 10 条规则仍为 pending。Demo 运行通过不代替人工设计审查。设计偏好、参数和适用范围需要在目标产品语境下判断。
- `facing-agents-and-designers` 本次两次访问仍不可用，保留原始章节定位；新增页面校准实现与具体参数为工程推导，不声称重新核实了原作者全文。Refactoring UI 的历史 403 本次未重现，已能读取相关公开章节，补充核验独立记录，未修改原始 public-index 或失败记录。
- 真实 iOS 惯性滚动、系统软键盘、VoiceOver、Safari、Firefox 未执行。Chromium 原生触摸输入不是实机证明。
- 无帧率、GPU 合成、内存基准及 WCAG 全面审计结论。构建有客户端依赖 use-client 指令提示与大于 500KB chunk 提示；构建成功，无阻塞错误；性能规模仍需在未来全量建设时评估。
- 没有尚缺的本地案例或占位源码；后台隐藏分支是明确的验收缺口，不隐藏在完成率中。未执行真实业务发布、发信或供应商调用；演示的保存、撤销、发布只改变本地页面状态。

## 数据保护与停止检查

'''+f"原始文件 SHA-256：`{audit['sha256']}`。收尾重新读取外部源文件与本地快照均一致；全部原始关联保持不变。校验器确认授权前 10 个原始 ID 与实际知识单元一致，共 {len(filelist)} 个 manifest，没有第 11 条单元。146 条剩余知识只保留 NOT_IMPLEMENTED 索引。\n\n"+'''`pnpm validate` 检查来源快照、ID、kind、证据等级、审核状态、完整原始记录、原始关联、路径、示例 ID 和范围；`pnpm build` 输出可部署的本地静态产物 dist。运行方法见 [README](../README.md)，机器读取步骤见 [reading-protocol](../catalog/reading-protocol.md)。没有初始化不存在的 Git 仓库，没有托管发布。

本批停止于以上交付，不开始后续知识；后台隐藏分支的环境限制与原始规则的人工审核随报告移交。
'''
(root/'reports/phase-1-acceptance-report.md').write_text(report)
print(summary['counts']);print('manifest count',len(filelist),'source preserved',current)

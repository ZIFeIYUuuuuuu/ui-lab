import json,pathlib,hashlib,collections
root=pathlib.Path(__file__).resolve().parents[1]
read=lambda p:json.loads((root/p).read_text())
def write(p,d):(root/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
runs=['reports/phase-2-browser-results.json','reports/phase-2-extended-results.json','reports/phase-2-integration-results.json','reports/phase-2-inertia-regression-results.json','reports/phase-2-popover-evidence-results.json','reports/phase-2-search-regression-results.json','reports/phase-2-clip-touch-results.json','reports/phase-2-rebuild-touch-results.json']
latest={}
for file in runs:
 for record in read(file)['results']:latest[(record['knowledgeId'],record['scenario'])]={**record,'sourceReport':file}
results=list(latest.values());assert all(r['status']=='PASS' for r in results),'还有未通过的最新场景，禁止提升验收状态'
idx=read('catalog/knowledge-index.json');units=idx[10:20];scope={e['id'] for e in units};newResults=[x for x in results if x['knowledgeId'] in scope];summary={'phase':'phase-2','date':'2026-12-01','browser':read(runs[0])['browser'],'counts':dict(collections.Counter(r['status'] for r in results)),'newUnitScenarios':len(newResults),'regressionAndSiteScenarios':len(results)-len(newResults),'sourceRuns':runs,'mergePolicy':'同 Knowledge ID、同场景按最新明确回归结果覆盖。原始失败文件保留，不伪装成一次全量测试。','results':results};write('reports/phase-2-acceptance-results.json',summary)
registry=read('catalog/library-registry.json')
for lib in registry:
 if lib['name']=='@floating-ui/react':lib['status']='INTEGRATED_CHROMIUM_VERIFIED';lib['verificationReport']='reports/phase-2-acceptance-results.json'
write('catalog/library-registry.json',registry)
manifestRows=[]
for entry in units:
 m=read(entry['manifestPath']);slug=m['id'].replace('/','--');folder='reports/phase-2-evidence/'+slug;unitResults=[x for x in results if x['knowledgeId']==m['id']];assert len(unitResults)>=5
 hashes={p:hashlib.sha256((root/p).read_bytes()).hexdigest() for p in m['implementationFiles']+m['sharedStyleDependencies']+sum((d['files'] for d in m.get('implementationDependencies',[])),[])}
 write(folder+'/results.json',{'knowledgeId':m['id'],'browser':summary['browser'],'status':'VERIFIED','sourceHashes':hashes,'results':unitResults,'scope':'本地真实 Chromium，鼠标/键盘/已执行的原生触摸及减少动态。原始规则仍待人工审核。'})
 evidence=[{'label':'第二批真实浏览器验收与源码哈希','path':folder+'/results.json'}]
 for variant in ['recommended','avoid','comparison']:
  p=folder+'/'+variant+'.png';assert (root/p).exists();evidence.append({'label':variant+' 实际页面截图','path':p})
 p=folder+'/interaction.webm';assert (root/p).exists();evidence.append({'label':'真实浏览器连续操作录屏','path':p})
 evidence.append({'label':'390px / reduced-motion 关键状态','path':folder+'/reduced-mobile.png'})
 extras={'pattern/adaptive-popover':[('flipped-arrow.png','自动翻转与箭头，实际视口截图')],'principle/executable-design-judgment':[('recommended-located.png','设计反馈定位到实际 DOM')],'pattern/map-wxad-bm-3':[('recommended-trial.json','真实实验导出'),('parameter-snapshot.json','实际采用参数与下一轮参数快照')],'principle/map-wxad-carousel-3':[('recommended-velocity.png','速度、距离与预测落点')],'interaction/map-wxad-carousel-5':[('none-trajectory.json','无回弹真实轨迹'),('light-trajectory.json','轻度回弹真实轨迹'),('strong-trajectory.json','强回弹真实轨迹')],'principle/map-wxad-2023-5':[('touch-320.png','320px 原生触屏操作')],'technique/css-clip-path':[('touch.png','触屏轮廓与稳定命中区')]}
 for file,label in extras.get(m['id'],[]):
  p=folder+'/'+file;assert (root/p).exists();evidence.append({'label':label,'path':p})
 m['verificationEvidence']=evidence;m['implementationStatus']='IMPLEMENTED';m['demoVerificationStatus']='VERIFIED';m['lastVerifiedAt']='2026-12-01';write(entry['manifestPath'],m);entry['implementationStatus']='IMPLEMENTED';entry['demoVerificationStatus']='VERIFIED';manifestRows.append(m)
 sources=m['rulePath'].replace('rule.md','references/sources.json');refs=read(sources);refs['thirdPartyLibraries']=[lib for lib in registry if any(l['name']==lib['name'] for l in m['libraries'])];write(sources,refs)
write('catalog/knowledge-index.json',idx)
baseline=read('reports/phase-2-baseline.json');protected=[p for p in baseline['files'] if p.startswith('knowledge/')];assert all(hashlib.sha256((root/p).read_bytes()).hexdigest()==baseline['files'][p] for p in protected)
modified=[p for p,h in baseline['files'].items() if (root/p).exists() and hashlib.sha256((root/p).read_bytes()).hexdigest()!=h];modified+=['pnpm-lock.yaml','catalog/source-registry.json'];modified=sorted(set(modified))
added=set()
for m in manifestRows:added.update(str(p.relative_to(root)) for p in (root/pathlib.Path(m['manifestPath']).parent).rglob('*') if p.is_file())
for folder in ['reports/website-audit','reports/phase-2-evidence','libraries/floating-ui-react']:
 added.update(str(p.relative_to(root)) for p in (root/folder).rglob('*') if p.is_file())
added.update(str(p.relative_to(root)) for p in (root/'reports').glob('phase-2-*') if p.is_file());added.update(['catalog/build-batches.json','knowledge/shared/phase-two.css','libraries/phase-2-THIRD_PARTY_NOTICES.md'])
added.update(str(p.relative_to(root)) for p in (root/'scripts').glob('*') if p.is_file() and ('phase-two' in p.name or 'phase-two' in p.name or p.name in ['audit-baseline-details.mjs','write-baseline-audit.py']))
changes={'phase':'phase-2','modifiedFiles':modified,'addedFiles':sorted(added),'firstBatchFrozenFiles':protected,'firstBatchModified':False,'originalJSONModified':False,'websiteVisualAndInteractionChanges':'现有网站源码仅增加 technique:实现技术 的类型标签；CSS、布局、动画、Token 和既有交互未改。新增演示仅使用 p2 作用域。','auditRecommendationsApplied':False,'remainingKnowledge':'第21条以后均 NOT_IMPLEMENTED，无新增占位知识单元。'};write('reports/phase-2-change-inventory.json',changes)
findings=read('reports/website-audit/findings.json');perf=[r for r in newResults if r['knowledgeId']=='technique/direct-drawer-transform' and r.get('detail',{}).get('performance')];bounce=next(r['detail'] for r in newResults if '真实导出轨迹' in r['scenario'])
report=f'''# Phase 2 第二批建设与网站基线审查验收

日期：2026-12-01。项目：`/Users/zifeiyu/Desktop/ui-lab`。

## 最终状态

**原始第 11–20 条已全部建设，并通过本地真实 Chromium 验收。** 新增 10 个独立单元、30 个真实 HTML 入口；全站当前 20 个单元、61 个入口，剩余 136 条为 NOT_IMPLEMENTED。未开始第 21 条。

合并后的最新浏览器矩阵：**{len(results)} 项 PASS，0 项 FAIL**。其中第二批知识 {len(newResults)} 项，第一批必要回归与整站接入 {len(results)-len(newResults)} 项；另有独立文件边界检查。定向回归覆盖同名场景，不重复计算通过数，不将多次执行伪装成一次。原始失败记录保留。

原始 10 条新规则的 `reviewStatus` 仍全部 pending，evidenceLevel、ID、kind 和 sourceReferences 均保留。VERIFIED 只说明本报告定义的本地实现矩阵通过，不代替人工批准。第一批 Toast 的历史 DEMO_VERIFIED 与未验证隐藏计时状态原样保留。

## A. 第二批建设结果

首先完整重读外部原始 JSON，确认 knowledge 数组第 11–20 条的顺序、ID 和名称与请求完全一致。沿用现有 Design Knowledge Unit、Manifest、Demo Lab 与样式方向。没有重建架构或第一批知识。

| 原始序号 / ID / 名称 | 规则与元数据 | 推荐 / 反例 / 对照 | 可迁移实现 | 实际交互依赖 | 浏览器验收 |
|---|---|---|---|---|---|
'''
for i,m in enumerate(manifestRows,11):
 link=lambda label,p:f'[{label}](../{p})'
 report+=f"| {i} · `{m['id']}`<br>{m['name']} | {link('rule',m['rulePath'])} · {link('manifest',m['manifestPath'])} | "+' / '.join(link(label,m[k][0]['path']) for label,k in [('推荐','recommendedExamples'),('反例','avoidExamples'),('对照','comparisonExamples')])+f" | {link('Component.jsx',m['implementationFiles'][0])} | "+(', '.join(x['name'] for x in m['libraries']) or '原生 CSS / Pointer Events / WAAPI / rAF')+f" | VERIFIED · {link('实测记录',m['verificationEvidence'][0]['path'])} |\n"
report+='''
各单元还提供 styles.css、usage-example.jsx、references/sources.json 和独立页面 React 入口。转盘的 Rotor.jsx / rotor.css 属于第 18 条可复用实现，第 19、20 条在 implementationDependencies 明确引用，不合并三个 Knowledge ID。新 CSS 使用 p2 作用域，未改既有样式。

设计判断工作台实际提供七类条件、可执行的状态到参数映射、反例、静态分支与真实 DOM 定位。重建案例提供项目自绘 SVG 参考和真实响应式页面；未分发外部设计稿媒体。转盘提供真实采样、预测落点、实际导出、单变量基准、人工观察与重抓。

### 依赖、版本与 License

| 库 / 技术 | 实际版本 / 许可 | 使用位置 | 核验与边界 |
|---|---|---|---|
| [Radix Dialog](https://github.com/radix-ui/primitives) | 1.1.15 / [MIT](../libraries/radix-ui-react-dialog/LICENSE) | technique/dialog-primitive-focus；technique/direct-drawer-transform | 实际安装 API、Portal/Overlay/Content、初始焦点、环绕、Esc 与归还；没有把手势仲裁归因于 Dialog |
| [Floating UI React](https://github.com/floating-ui/floating-ui) | 0.27.16 / [MIT](../libraries/floating-ui-react/LICENSE) | pattern/adaptive-popover | useFloating、offset/flip/shift/arrow/size、autoUpdate、FocusManager/Portal 真实集成；不是声称最新版本 |
| 原生浏览器能力 | 当前 Chromium | CSS clip-path；WAAPI 决策与语义动效；Pointer Events/rAF 转盘 | 以透明单位、真实输入和采样为目的；不把自定义实验引擎冒充成熟第三方库 |

完整登记与实际使用位置见 [library-registry](../catalog/library-registry.json)。新增包及传递依赖许可见 [Phase 2 notices](../libraries/phase-2-THIRD_PARTY_NOTICES.md)。原有依赖未替换。原生 CSS/WAAPI 更适合本批基础轮廓与条件解释；没有无理由安装完整动画系统，也没有把未集成的候选库登记为已使用。

核验来源见 [phase-2-source-checks.json](phase-2-source-checks.json)。对应官方文章、GitHub、文档和安装源码用于交叉核对。维护情况记录可核验状态，不以固定版本推断未来维护承诺。Facing Agents and Designers 本次无可复核全文，保留原定位与待人工复核说明；其余可读取来源支撑工程整理。

### 真实浏览器验收

Chrome / Chromium 158.0.8127.37。使用 1440×1000 桌面、390×844 移动模拟、320px 窄屏及 420×380 矮窗口。原生鼠标、键盘、Chromium CDP 触摸及 Playwright 原生 tap 输入。全部从真实 HTML 或 Demo Lab 入口操作，**未用 fixture、mock、stub、请求拦截或固定模型回复代替行为**。这些演示没有业务后端或模型调用。

- [完整最新矩阵](phase-2-acceptance-results.json)：记录每条场景与实际来源运行文件。
- [基础 40 项](phase-2-browser-results.json)：全部 30 个正面、反面、对照页面操作与 10 个控制台检查。
- [扩展检查](phase-2-extended-results.json)：减少动态、键盘、移动布局、触摸取消、翻转与关闭后的测量、语义开合、条件映射、轨迹比较。
- [整站与必要回归原始记录](phase-2-integration-results.json) 和 [筛选定向回归](phase-2-search-regression-results.json)：后者修正原始集成记录中歧义定位器导致的失败，最终矩阵已按同名场景替换。
- [速度/距离散点回归](phase-2-inertia-regression-results.json)、[真实视口浮层证据](phase-2-popover-evidence-results.json)、[Clip 触屏](phase-2-clip-touch-results.json)、[重建触屏](phase-2-rebuild-touch-results.json)。

| Knowledge ID | 实际场景 | 最新结果 | 原始证据 |
|---|---|---|---|
'''
for row in results:report+=f"| `{row['knowledgeId']}` | {row['scenario']} | {row['status']} | [{pathlib.Path(row['sourceReport']).name}]({pathlib.Path(row['sourceReport']).name}) |\n"
report+='''
### 测量结果的范围

长列表比较使用相同 800 条内容、视口与把手路径，CDP 实际记录样式重算。下表仅是当前运行，包含测量和截图开销，不是统计基准，不推断跨设备 FPS 或 GPU 合成。

| 本地场景 | RecalcStyleCount | RecalcStyleDuration（ms） |
|---|---|---|
'''
for r in perf:report+=f"| {r['scenario']} | {r['detail']['performance']['RecalcStyleCount']} | {r['detail']['performance']['RecalcStyleDuration']*1000:.3f} |\n"
report+='''
直接写目标 transform 与祖先继承变量的作用域已实际观察，释放/取消后的内联清理通过；没有凭原理写出“所有设备更快”。

本地同一 30° 目标下，下载的真实轨迹给出下列过冲。它们是当前实现/环境的观察值，不是原作者参数或人的偏好结论。

| 模式 | 实际过冲（deg） | 实际样本数 | 原始轨迹 |
|---|---|---|---|
'''
for row in bounce:report+=f"| {row['mode']} | {row['overshoot']:.4f} | {row['samples']} | [{pathlib.Path(row['file']).name}](../{row['file']}) |\n"
report+='''
### 截图、录屏与故障处理

每个新单元 manifest 链接推荐、反例、对照截图、关键状态、results.json 与真实 interaction.webm。转盘另提供实际下载的 JSON。主入口图见 [第二批首页](phase-2-evidence/home-desktop.png)、[决策工作台](phase-2-evidence/decision-detail-desktop.png)、[移动导航](phase-2-evidence/navigation-mobile.png)。浮层关键态使用真实视口截图，避免 fullPage 临时扩展视口触发重新定位；未编辑或合成截图。

保留 phase-2-first-run-results.json / phase-2-first-run.log、phase-2-diagnosis.log、phase-2-integration-first-results.json / log：

1. 非模态 Popover 移焦到演示控制区后，默认 FocusManager 不应无条件夺回外部焦点；实测 Esc 后留在控制区。根据实际关闭原因只对 escape-key 显式归还入口，选择项目继续由 FocusManager 管理。原路径重验通过。
2. 转盘输入后曾在首帧前读到旧 idle，提前解析尚未生成的记录。延迟读取能得到真实记录，源码显示公开状态只在下一帧写入；改为开始收尾时同步确认状态，后续通过真实完成标识等待。没有增加假记录或放宽速度、落点和重抓断言。
3. 集成筛选测试用全局 status 定位，同时命中 output 与空结果提示。保留严格期望并限定到实际浮层的 status；定向重验了空结果、真实筛选、选择和焦点返回。
4. 新案例功能核对补齐本地名单筛选，并让实验历史记录该轮实际参数快照；调整参数影响下一轮，不篡改正在完成的实验归因。以上均只修改第二批新代码，没有实施网站审查建议。

### 遗留与未执行项

- 新建 10 条在上述本地矩阵内全部通过，没有残留 FAIL。
- Safari、Firefox、真实 iOS 惯性/软键盘、VoiceOver 与目标用户偏好研究未执行；触摸模拟不能冒充真机。
- 未测目标设备 FPS 或内存基准。样式计数与单次时长不能替代性能统计。
- clip-path 只确认当前 Chromium 的同顶点 polygon 插值；三角形不同路径与静态回退明确不承诺连续插值。
- 每轮转盘轨迹为有界实际采样，图示用于观察；原作者 40px/deg、power=.35、timeConstant=180 与本地单位/弹簧模型分开记录，不声明数值等价。
- 所有原始设计原则仍需人工判断；第一批 Toast 的历史后台隐藏未验证项没有被本次任务掩盖或自动升级。

## B. 当前网站独立基线审查

[完整审查报告](website-audit/audit-report.md)、[发现 JSON](website-audit/findings.json)、[覆盖范围](website-audit/coverage.md)。基线在第二批建设前截取，源哈希见 [phase-2-baseline.json](phase-2-baseline.json)。独立指任务与时间基线分离；由同一执行者实施，不声称外部或独立代理审查。

覆盖首页、三类筛选、搜索/空结果、全部第一批文章与源码/案例切换、20 个独立正反入口、桌面/平板/移动/窄屏；代表性 Drawer/Toast/Dialog 操作和键盘焦点。视口 1440、900、390、320px。按页面类型抽样截图，未执行路径见 coverage；不把第二批新增内容归因为旧网站缺陷。

保留现有阅读式目录、深青主操作、浅灰对照与可见证据状态；这些选择适合开发者先操作再读源码。无需为了审查而更换视觉语言。

| 发现 | 位置与影响 | 依据 / 去重 | 建议（未实施） | 截图 |
|---|---|---|---|---|
'''
for f in findings:report+=f"| {f['id']} / {f['priority']} · {f['title']} | {f['location']}；{f['impact']} | {', '.join(f['relatedKnowledge']) or '第一批未直接覆盖'}；潜在原始重叠：{', '.join(f.get('originalCatalogPotentialOverlap',[])) or '待用户判断'} | {f['suggestion']} | [{f['id']}](website-audit/{f['screenshot']}) |\n"
report+='''
## C. 新规则候选

共 4 份 PENDING_USER_REVIEW 处理记录：1 项为已有规则的应用问题，不建议重复建正式规则；3 项是第一批未直接覆盖的候选。与全量原始索引也作了去重：字体、当前导航、正文行长等未建设记录作为潜在重叠单独标出，未借关联建设额外单元。

'''+''.join(f"- [{f['title']}](website-audit/rule-candidates/{f['candidate']})：{f['classification']}；{f['status']}。\n" for f in findings)+'''
候选包括问题位置、观察、影响、建议等级、截图、相关 ID、重复风险和前端验证方法。**均需用户裁定；未加入正式索引，未生成完整知识单元，未改旧规则。**

## D. 修改边界

[逐文件变更清单](phase-2-change-inventory.json) 列出新增与修改路径。没有 Git 仓库，本报告以任务前哈希与明确路径清单审计。

修改的既有文件：

'''+''.join('- `'+p+'`\n' for p in modified)+f'''
其中网站源码 main.jsx **仅增加 `technique:实现技术` 类型标签**。边界脚本删除该新增标签后计算哈希，与原网站源码完全相同；styles.css、ExampleStage、registry 和其他既有组件未改。校验器改为读取明确授权的 build-batches，避免将第一批数量永久写死。package/lock 只新增 Floating UI；来源与库注册仅追加本批核验与使用位置。README 追加增量说明。

新增文件：10 条知识的完整子树（含 30 个 HTML）、共享 p2 样式与转盘引擎、Floating UI 核验和 License、批次登记、网站审查目录与候选、浏览器操作/范围检查脚本、截图/视频/实际运行 JSON 和验收报告。具体逐文件路径在上述清单，不用目录摘要冒充文件清单。

**{len(protected)} 个第一批知识资产哈希全部保持；第一批文章、实现、示例、manifest 和 references 均未改。原始 JSON 未改，398 条原始关联未改。W01–W04 的网站审查建议没有被实际修复。**

## E. 停止检查

- 第 11–20 条顺序与原始数组一致，10 条全部 VERIFIED（本地实现维度）。
- 当前共 20 个正式单元，后续 136 条为 NOT_IMPLEMENTED；没有第 21 条单元。
- 网站审查已保存，候选全部待用户审核；未混入正式索引。
- 第一批文件与原始数据保持；没有重做网站或替换已有组件库。
- 构建与完整性检查通过。构建仍提示较大客户端 chunk 和依赖 use-client 指令；记录限制，不借本任务重构或分包优化。
- 运行 `pnpm dev` 可访问本地 Demo Lab；无托管发布、自动更新、CI 门禁、完整 Skill 或 Agent 系统。

本批建设与审查在此停止，等待用户验收；不继续下一批。
'''
(root/'reports/phase-2-acceptance-report.md').write_text(report)
print('browser',len(results),'PASS; new-unit',len(newResults),'PASS; frozen first-batch',len(protected));print('modified',modified)

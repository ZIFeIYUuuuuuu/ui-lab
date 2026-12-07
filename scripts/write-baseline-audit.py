import json,pathlib
r=pathlib.Path('reports/website-audit');findings=[
{'id':'W01','priority':'P2','title':'首页可操作预览压缩了真实命中与阅读尺寸','location':'首页 .inline-preview，900/390/320px','observation':'预览仍是可聚焦、可点击的真实组件，但 zoom=.65；实际按钮视觉字号 9.1px，首个按钮高度约 27.3px。小预览没有明确区分“概览”与“完整操作区”。','impact':'用户可能在首页就尝试精细参数或触屏操作，阅读和点击成本增大。','relatedKnowledge':['principle/calibrate-design-language','principle/action-hierarchy'],'classification':'EXISTING_RULE_APPLICATION','suggestion':'未来评估将缩略预览设为概览并提供明确完整体验入口，或保留真实操作尺寸。当前不修改。','screenshot':'screenshots/home-390.png','candidate':'candidate-preview-operating-scale.md','duplicateRisk':'已有真实页面校准原则能够指导检查，暂不建议创建独立正式规则。'},
{'id':'W02','priority':'P2','title':'长文章没有章节入口与阅读位置线索','location':'HoverFill 详情的 .article 与 .reading-aside，其他同模板文章','observation':'实测文章有 8 个二级标题，右栏仅“规则原文”和“机器元数据”；滚动到验收或来源后没有章节目录和当前章节标识。','impact':'返回参数、边界或验收段需要重新滚动搜索；操作 Demo 后回文章的位置难找。','relatedKnowledge':[],'classification':'NEW_RULE_CANDIDATE','suggestion':'未来评估标题锚点、轻量章节导航与当前阅读位置；移动端用折叠目录。当前不修改。','screenshot':'screenshots/article-related.png','candidate':'candidate-article-section-navigation.md','duplicateRisk':'第一批正式规则未覆盖文章阅读定位；可能与后续原始排版/导航知识重叠，需用户裁定。'},
{'id':'W03','priority':'P2','title':'源码超长行让窄屏阅读失去局部上下文','location':'HoverFill 详情 / 把实现带走 / Component.jsx','observation':'390px 视口下代码区 clientWidth=350px、scrollWidth=10465px；文件只有 12 行，最长一行 1314 字符。页面本身没有横向溢出，但代码内部需要大量横向平移。','impact':'阅读事件分支和对应 JSX 时容易失去行内上下文；复制可用并不能代替阅读体验。','relatedKnowledge':[],'classification':'NEW_RULE_CANDIDATE','suggestion':'未来保留完整源码，并比较格式化分行、折行切换与局部段落定位；不在本任务格式化第一批源码。','screenshot':'screenshots/code-mobile.png','candidate':'candidate-source-reading-granularity.md','duplicateRisk':'不等同于“禁止水平滚动”，代码本身可以有水平滚动；规则应约束可阅读粒度而非强制断所有行。'},
{'id':'W04','priority':'P3','title':'组件关键词命中没有说明匹配依据','location':'首页搜索 drawer','observation':'搜索实际返回动效服务任务、悬浮抽屉、抽屉滚动与拖拽仲裁三条；第一条因 componentTypes 包含 drawer 而命中，但结果中不显示组件标签或命中字段。','impact':'用户可能不理解一个没有 drawer 文案的规则为何出现在结果里，关联检索能力不易被发现。','relatedKnowledge':[],'classification':'NEW_RULE_CANDIDATE','suggestion':'未来比较简洁组件标签或匹配原因提示，不以增加整屏元数据作为默认解法。当前不修改。','screenshot':'screenshots/search-drawer.png','candidate':'candidate-search-match-explanation.md','duplicateRisk':'第一批没有搜索结果规则；需与后续信息架构知识核对。'}]
for f in findings:
 f['status']='PENDING_USER_REVIEW';f['rootCauseConfidence']='HIGH';f['evidenceType']='REAL_CHROMIUM_OBSERVATION';f['applied']=False
 (r/'rule-candidates'/f['candidate']).write_text(f'''# {f['title']}

状态：PENDING_USER_REVIEW。处理类型：{f['classification']}。未加入正式知识索引，未形成完整知识单元。

## 问题与真实位置

{f['location']}。{f['observation']}

## 影响与建议规则

{f['impact']}

SHOULD：{f['suggestion']}

MUST：判断必须能指向真实元素、输入方式和视口，未执行的路径不计通过。MAY：在实际用户任务需要时提供更密集的布局，但要保留完整体验的可达路径。这里的等级仅为候选建议，尚未生效。

## 证据、关联与重复风险

[真实截图](../{f['screenshot']})。相关已建设 Knowledge ID：{', '.join('`'+x+'`' for x in f['relatedKnowledge']) or '第一批没有直接覆盖的正式 ID'}。

{f['duplicateRisk']}

## 如何用前端案例验证

固定同一知识内容，在 1440、900、390、320px 和键盘/触屏路径下比较当前基线与建议变体。记录完成同一检索、阅读或 Demo 操作的步骤、可见状态、焦点与必要滚动，不把纯截图一致当成体验成立。现阶段只保存候选，不创建这些变体、不修改现有页面。
''')
(r/'findings.json').write_text(json.dumps(findings,ensure_ascii=False,indent=2))
cov=json.load(open(r/'browser-coverage.json'));(r/'coverage.md').write_text('# 审查覆盖\n\n基线：第二批建设前，10 个单元、31 个入口。来源文件与网站代码哈希在 ../phase-2-baseline.json。浏览器 Chrome 158.0.8127.37；鼠标与键盘，1440×1000、900×900、390×900、320×900。\n\n'+ '\n'.join('- '+x['name']+'：'+x['status'] for x in cov['coverage'])+'\n\n详情附加操作：推荐 Drawer 打开、滚动、保存和 Esc；Toast 连发、展开与撤销。推荐和反例独立入口共 20 个均打开并检查 Focus；详情视图的推荐/反例/对照全部切换。\n\n范围说明：本次对全部第一批文章做模板与可达性检查，按页面类型选择 6 个长文章截图；没有重做第一批完整功能验收。未对每个反例重放全部复杂手势，未用触摸真机、Safari、Firefox 或读屏。Loading 不适用：工作台没有业务网络请求或异步业务提交。Disabled 取步骤组件首步“上一步”为样本；Hover/Focus 通过浏览器实际点击与键盘访问，未声明逐像素或帧率审计。\n\n未发现被测页面整体横向溢出；源码区内部超长行单独记录，不能混为页面溢出。浏览器无 pageerror。候选规则不计为已实施优化。\n')
(r/'audit-report.md').write_text('''# 当前知识库网站基线审查

模式：FULL_PRODUCT_UX，只读。审查对象为当前 Frontend Design Knowledge System / Demo Lab，不是其他项目。基线在第二批代码建设前冻结。审查作为独立工作流执行，由同一执行者完成，不声称有独立审查代理或外部评审人。

## 观察结论

保留现有视觉方向：深青主操作、白色阅读面、浅灰实验台与列表式目录相互协调；来源、原始审核与实现验证同时可见。详情先对照再文章，有利于开发者把规则和真实行为联系起来。推荐/反例有文字与不同边线，不单靠颜色区分。1440 到 320px 均未观察到页面整体横向溢出；移动导航可展开，源码复制和独立案例入口实际可用。

没有理由在本次增量建设中改首页、换字体、改 Token 或重做导航。保留列表比新增卡片网格更适合长中文 ID 与解释文字；如果未来以快速浏览大量短条目为主，再比较密度方案。

## 发现清单

| ID | 程度 | 真实位置与问题 | 对应已有规则 | 建议方向 | 证据 |
|---|---|---|---|---|---|
'''+''.join(f"| {f['id']} | {f['priority']} | {f['location']}：{f['observation']} | {', '.join(f['relatedKnowledge']) or '候选缺口'} | {f['suggestion']} | [{f['title']}]({f['screenshot']}) |\n" for f in findings)+'''
完整重现依据与分类见 [findings.json](findings.json)，实际覆盖见 [coverage.md](coverage.md)、browser-coverage.json 和 detail-observations.json。没有以“点击成功”推导整体体验无需改进，也没有把第一批有意的反例行为登记成网站缺陷。

## 候选与修改边界

共 4 份 PENDING_USER_REVIEW 处理记录：1 项是现有原则的应用问题，不建议重复建正式规则；3 项是第一批未直接覆盖的候选。所有新候选有重复风险说明，均需用户裁定。没有加入 catalog 的正式索引，没有生成知识单元，没有应用建议。

## 接入第二批所需的最小变更（与审查发现分开）

当前导航 kind 标签只有 principle/pattern/interaction；第二批首次出现 technique，需要仅增加“实现技术”标签，使新增知识可通过现有侧栏与分类找到。现有完整性校验器将允许范围固定为 firstBatch 的 10 条，需要改为读取明确登记的批次授权列表，避免误拒绝合法第 11–20 条。这两项仅用于必要接入，不实施上述 W01–W04 的建议；第一批文章、组件、CSS 与原始 JSON 保持不变。

其他架构与呈现问题交由用户决定，本次不重构。
''')
print('audit records',len(findings),'new candidates',sum(f['classification']=='NEW_RULE_CANDIDATE' for f in findings))

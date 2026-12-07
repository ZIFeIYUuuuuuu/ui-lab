# 04 两种候选来源 · Pass

已有组合在 signal 页真实生成 B/G，局部轻调得到 D/H；操作、父子关系和同视口对照见上级目录 results.json、layout-recheck.json 和录屏。

Codex 候选从工作台界面点选「Codex 创作」发起。整页与局部任务均先实际启动本机 CLI，再通过工作台的「取消任务」结束。执行创作的是本次已登录的 Codex 对话。对话读取冻结清单中的基版、意图、范围和锁定字段，依据宿主实际源码分别撰写 page.css、local.css，再调用 handoff.mjs 登记。两次命令真实输出在 page-handoff.txt、local-handoff.txt。各任务目录中的 status.json 记录原 CLI 取消，handoff.json 记录对话接续，source.diff 保存实际变化。

|范围|任务|候选|复验|
|---|---|---|---|
|整页|12011d01-b573-4e77-898c-27cb0d3dcce9|I|同一 960px 视口，消息窗左缘从 312px 到 57.59px，正文和入口改为两行网格。390px 视口两边各留 18px。能关闭消息再打开，刷新仍能操作。|
|单一元素|6b5e34a0-076f-4f99-91b1-b3914e7f5a3a|J|只为 #message-body 增加电报标记线与横线。进入按钮的四项几何量与 A 相同，原窗口也未移动或改变尺寸。刷新后仍能关闭和重开。|

page-submit.webm、local-submit.webm 记录正常入口发起和取消。replay.webm 记录重开操作，A.png、I.png、J.png 是同视口实际截图，I-narrow.png 是窄屏，replay.json 保存 Chrome 实际计算样式和位置。

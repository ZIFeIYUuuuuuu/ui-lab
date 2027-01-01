# UI Lab 桌面端 · 设计依据与运行依赖

## 资料从哪里来

Web 快照固定在 `9297122aa6f69938d2fc4a050dd2a86f66e1a889`。只投影当前需要的文件与元数据，不合并提交、不切换工作树、不替换根配置。桌面应用在本机读取 `catalog/decision/`，运行时不需要 GitHub。

| 对象 | 来源和运行方式 |
|---|---|
| 设计宪章和规范 | [V2](DESIGN_CONSTITUTION.md) 和 [分册目录](design-constitution/README.md)。将目标、业务、许可、可访问性放在视觉表现之前。界面点击「规范」可读原文。 |
| 5 个 Skills | `.agents/skills/ui-lab-*/` 下的 5 个入口与 7 份附属引用。按任务选用相关领域，每次读取核对 SHA-256。依赖缺失或内容变化时，显示停用原因。 |
| 156 条规则 | 复用本机 [索引](../catalog/knowledge-index.json)、原文和 398 条关系。规则中的 16 条 recipe 归在知识条目中。原始规则的审阅状态、引用和本机验收分开显示。 |
| 83 个动效词条 | 由 [词汇表](../workbench/terms/index.json) 的 case 关联原始条目。回放、正反例与实现文件均由登记路径解析。 |
| 11 个交互配方 | 从已固定的 examples.ts 提取，校验原则、模式及状态可达性。保留状态、键盘、打断、退化和验收动作。工作台推荐的是兼容候选，移植后仍要验证。 |
| 组件与交互 | 491 份本地清单与 670 项上游元数据保持各自 ID。15 条示例边指向可打开的上游条目。17 个实际处理器由 [单一交互注册表](../workbench/sdk/interaction-registry.js) 管理，16 个快速预览，弹性拖选走源码轨。 |

### 升级与校验

用 `python3 desktop/scripts/import-decision.py --check` 对照本机 Git 对象核验固定版本，用 `node desktop/scripts/verify-decision.mjs` 校验运行数据。只有维护数据时才运行不带 `--check` 的导入命令。读取 Web 原件需要本仓库能通过 git show 打开固定对象。脚本拒绝覆盖已编辑的 Skill 和规范。变更固定版本前核验原件、使用策略和依赖，复查差异后重新打包。请勿把重新计算摘要当作批准。旧版本如果无法按当前权限或哈希重现，仍可查看历史与事务，必须重新核验后才能使用来源。

应用从 [resources.json](../catalog/decision/resources.json) 加载版本与文件摘要，组件策略在 [resources.ts](../desktop/src/main/resources.ts) 和 [materials.ts](../desktop/src/main/materials.ts) 中执行。未核实的同名关系只用于导航。对已关联上游的参考，要求源地址与入口摘要同时吻合、上游允许且依赖许可已核实。对本机独立参考，采用已核对的本地元数据、许可、入口和声明文件清单，未登记文件不读取。策略不会给宿主自动安装依赖。受限项可以用已有行为描述指导独立实现，不能传入入口文件或移植上游代码。

### 混合检索

检索同时使用名称、关键词、标签、症状别名及本机多语言 E5 的归一化余弦相似度。文字命中优先于宽松语义匹配。缺少模型、启动中或推理超时均明确降级，不会上传查询。子进程只接收公开目录文本和搜索短语，不接收宿主文件。向量按语料与模型摘要存入 `desktop/.local/semantic`。空闲十分钟后退出。

macOS 要求 Node 22.18+。桌面检索依赖单独锁在 `desktop/semantic/package-lock.json`。首次在新环境安装时使用以下命令。

```sh
npm ci --prefix desktop/semantic --ignore-scripts --no-fund --no-audit
pnpm --filter @ui-lab/desktop pack:mac
codesign --verify "desktop/dist/UI Lab.app"
```

本机使用已有 `~/.cache/ui-lab/knowledge-search/models/761b726dd34fb83930e26aab4e9ac3899aa1fa78/Xenova/multilingual-e5-small/` 中的三个配置与分词文件和 `onnx/model_quantized.onnx`。完整摘要在 [离线进程](../desktop/semantic/model.mjs)。默认不下载模型。

## 各入口的证据边界

| 入口 | 输入与落点 |
|---|---|
| 设计方向 | 用选区测量和简报模板拟定方向，整页生成载入视觉、信息架构与自适应规范。 |
| 交互设计 | 组件抽卡、自然语言微调、参考创作和批量走查都带入宪章优先级与交互规范。选配方后加入状态机、限制、键盘与验收动作。 |
| 设计审查 | AI 诊断只根据控件测量和结构作建议。没有访问源码的读权限时不宣称完成完整代码审计。 |
| 视觉评审 | 仅使用匿名测量与预检计数，列出观察、推断和缺失证据。没有向 Codex 发送原始截图，不能据此作独立看图评分。 |
| 迭代规划 | 给出目标、淘汰理由、执行顺序和验收动作。生成、比较、修改与确认仍由用户触发。 |

所有生成走现有只读 Codex 会话和结构化应答，模型不能自行运行工具、写文件或批准。宿主的实际写入仍通过工作树、差异、正常与减弱动态复核和原子事务。手动调整与本地组合不调用模型。未通过预检的候选保留失败记录，不进入通过版本列表。

## 决策记录

每个配置写入 `workbench/.local/desktop/<profile>/`。Skill 的运行凭据在 `skill-runs/`，决策记录保存为 `decisions/<version>.json` 和同名 Markdown。材料摘要、模型回合、方法与引用跟随候选清单。设计者的取舍和受控写回是两件事。撤销记录按真实事务账本重建，重新打开决策详情时再核对。版本删除或早期版本没有记录时不补造结论。报告里只收录隔离验收配置的证据。

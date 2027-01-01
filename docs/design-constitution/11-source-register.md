# 11 · Source Register — 来源登记、权威级别与归因

本文件登记 UI Lab 设计规范采用的来源。来源被列入登记表，不代表其全部文章已采集、全文审阅或导入 Knowledge Search。只有有明确证据的内容才能标记为已审阅。

## 1. 来源类型

| 类型 | 含义 | 如何使用 |
|---|---|---|
| NORMATIVE_STANDARD | 正式标准或规范 | 按条款适用性验证，不随意改写为主观建议 |
| PLATFORM_GUIDELINE | 平台设计指南 | 按平台、用户和场景使用 |
| USABILITY_HEURISTIC | 可用性启发式或研究 | 作为诊断框架，不等同于强制标准 |
| DESIGN_SYSTEM_PATTERN | 经实践形成的组件和流程模式 | 参考模式及其上下文，不机械复制 |
| ENGINEERING_GUIDANCE | 工程实现和性能指导 | 结合真实浏览器和设备测量 |
| AUTHOR_PRACTICE | 作者经验和设计实践 | 保留作者语境、原文定位和适用边界 |
| UI_LAB_DERIVED | UI Lab 综合推导 | 明确推导链和实验状态 |

## 2. 核心来源

| 来源 | 类型 | 主要领域 | 当前状态 |
|---|---|---|---|
| Refactoring UI | AUTHOR_PRACTICE | 视觉层级、间距、字体、颜色、深度、布局 | 项目 PDF 已有章节和页码审计 |
| 设计垂点 | AUTHOR_PRACTICE | 功能性动效、共享交互、连续性、惯性 | 已登记的 30 篇目录内容；具体笔记按证据状态使用 |
| Emil Kowalski | AUTHOR_PRACTICE | Easing、Spring、Duration、频率、中断、性能 | 已登记 10 篇文章；具体笔记按证据状态使用 |

## 3. 补充来源

### Apple Human Interface Guidelines
- 官方入口：https://developer.apple.com/design/human-interface-guidelines/
- 类型：PLATFORM_GUIDELINE。
- 用途：平台体验、用户控制、一致性、输入方式、导航、动效和系统行为。
- 使用边界：Apple 平台指南不能未经适配就当作所有 Web 项目的强制规范。
- 当前状态：已纳入 V2 参考范围；具体主题需逐条审阅并建立证据后，才能标记 SOURCE_REVIEWED。

### Nielsen Norman Group
- 官方入口：https://www.nngroup.com/articles/ten-usability-heuristics/
- 类型：USABILITY_HEURISTIC。
- 用途：系统状态可见、现实世界匹配、用户控制、一致性、错误预防、识别优于记忆、效率、简约、错误恢复和帮助。
- 使用边界：启发式用于发现问题，不等同于正式合规标准或特定用户研究结论。
- 当前状态：已纳入 V2 参考范围；需按具体文章和主题建立来源记录。

### WCAG 2.2
- 官方规范：https://www.w3.org/TR/WCAG22/
- 类型：NORMATIVE_STANDARD。
- 用途：Web 内容无障碍的可测试成功准则。
- 使用边界：按适用条款和目标等级验证；不能把自动扫描结果当作完整合规证明。
- 当前状态：作为项目默认无障碍验收目标的规范来源；每项实现需记录适用条款和测试证据。

### GOV.UK Design System
- 官方入口：https://design-system.service.gov.uk/
- 类型：DESIGN_SYSTEM_PATTERN。
- 用途：表单、错误信息、任务流程、确认、成功和服务状态。
- 使用边界：模式来自特定服务设计语境，应结合产品任务调整，不机械照搬政府服务视觉。
- 当前状态：已纳入 V2 参考范围；具体组件模式需逐条登记。

### web.dev
- 动画指南：https://web.dev/articles/animations-guide
- 性能入口：https://web.dev/explore/learn-core-web-vitals
- 类型：ENGINEERING_GUIDANCE。
- 用途：动画实现、浏览器渲染、交互响应和性能测量。
- 使用边界：工程建议需要在目标浏览器、设备和实际页面上验证；不能凭 CSS 属性推断性能必然良好。
- 当前状态：已纳入 V2 参考范围；具体技术建议需逐条审阅。

### React Aria（实现参考）
- 官方入口：https://react-spectrum.adobe.com/react-aria/
- 类型：IMPLEMENTATION_REFERENCE。
- 用途：语义、键盘交互、焦点和可访问组件行为的实现参考。
- 使用边界：实现库不是规范标准；使用它不自动证明整个产品符合 WCAG。
- 当前状态：参考来源，未作为独立设计原则库。

## 4. 来源证据要求

每条来源知识至少记录：

- sourceId、作者或组织。
- 标题和 URL。
- 发布者或维护者。
- 来源类型。
- 文章章节、页码、标准条款或具体示例位置。
- 获取或复核日期。
- 内容指纹（可用时）。
- 原文摘录的必要范围。
- 编辑释义。
- 适用条件和反例。
- 审核状态。

不得将来源标题、目录或搜索摘要当作已阅读全文的证据。

## 5. 版权和再利用

- 优先保存短摘录、定位、元数据和原创编辑笔记。
- 不大段复制受版权保护的文章、书籍或付费内容。
- 不把公开 Demo 可访问等同于源码或素材再分发许可。
- 组件源码、图像、字体、图标、视频和 Demo 数据分别审查许可。
- 任何独立实现都必须保留实现来源和素材权利记录；重写代码不自动消除对受保护表达的风险。

## 6. 知识状态

- REGISTERED：来源已登记。
- SOURCE_LOCATED：找到具体位置。
- SOURCE_REVIEWED：实际审阅具体内容。
- EXTRACTED：已提取编辑笔记。
- EVIDENCE_VERIFIED：定位证据复核通过。
- APPROVED：人工批准进入正式知识。
- NEEDS_REVIEW：来源变化或证据不足，需重新审核。

不要把 REGISTERED 说成 SOURCE_REVIEWED，也不要把来源参考范围说成已完成全文采集。

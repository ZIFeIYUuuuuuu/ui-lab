# Interaction Recipe Engine

交互配方把设计来源、组件兼容性、状态机、视觉与运动规格、实现入口、浏览器证据和质量状态连接起来。

**上位规范：** [UI Lab Design Constitution](./DESIGN_CONSTITUTION.md)。  
**详细匹配规则：** [Component Selection & Enhancement](./design-constitution/12-component-selection-and-enhancement.md)。  
**决策记录：** [Design Decision Record](./DESIGN_DECISION_RECORD.md)。

## 1. MCP 入口

| MCP 工具 | 输入 | 结果 |
|---|---|---|
| search_design_knowledge | 任务、来源或知识类型 | 原文证据、UI Lab 推导及可用配方 ID |
| search_interaction_recipes | 关键词、组件类型和条数 | 匹配配方、实现入口、状态和来源位置 |
| get_interaction_recipe | 完整配方 ID | 状态机、动效规格、键盘、触控、减少动态效果、实现、证据和限制 |

来源知识与实现配方是不同实体。搜索结果必须保留归因类型和审核状态。

## 2. Recipe 必需契约

每份配方必须声明：

- 身份：id、name、version、status。
- 来源：sourceEvidence、provenanceType、licenseContext。
- 目标：designGoal、userBenefit、interactionIntent。
- 兼容性：compatibleRoles、requiredCapabilities、optionalCapabilities、requiredEvents、requiredStates、requiredSlots。
- 冲突：conflictsWith、constraints、dependencies。
- 行为：trigger、stateMachine、entry、exit、interruption、reversal。
- 视觉：visualChange、spatialRelationship、contentImpact。
- 动效：motionType、duration、easing、spring、transformOrigin、frequencyConsideration。
- 无障碍：keyboard、focus、assistiveTechnology、reducedMotion。
- 自适应：responsiveRules、touchBehavior。
- 性能：performanceBudget、resourceLifecycle。
- 适用边界：appliesWhen、avoidWhen、tradeoffs。
- 实现：implementationStrategy、implementationReference。
- 证据：browserEvidence、humanReview、knownLimitations。

具体 TypeScript 字段应与 packages/design-knowledge 中实际 schema 保持兼容。新增字段先通过迁移和向后兼容测试，不得只更新文档却假装运行时已支持。

## 3. 归因和状态

来源性质：

- AUTHOR_EXPLICIT
- UI_LAB_DERIVED
- AI_EXPLORATION

审核状态：

- DRAFT
- SOURCE_REVIEWED
- IMPLEMENTED
- BROWSER_VERIFIED
- HUMAN_REVIEWED
- APPROVED
- BLOCKED
- DEPRECATED

状态可以按证据范围分开记录。例如某配方的桌面 Hover 已验证，不代表触屏、键盘和所有浏览器均已验证。

## 4. 匹配原则

先进行硬兼容过滤，再进行上下文适用性判断，最后进行候选排序。

必须检查组件角色、所需能力、事件、状态、Slots、冲突、依赖、业务行为、无障碍、响应式、性能、许可证和素材权限。

不兼容的方案不得进入抽卡池。没有合适增强时允许返回 No Enhancement Required。

## 5. A/B 与浏览器验证

A/B 必须比较有意义的设计决策，尽量保持同一任务、内容、数据、业务功能和视口。记录具体差异、适用边界、取舍和未验证范围。

BROWSER_VERIFIED 必须对应明确的浏览器、视口、输入方式和测试行为。自动化通过、浏览器观察、性能测量和人工评审分开记录。

## 6. 现有示例

现有十份示例配方和 Shared HoverFill 实验继续保留。其既有证据范围不因本规范更新而自动扩大。任何未实际测试的设备、状态或行为都必须保持未验证标记。

## 7. 相关规范

- [设计宪章](./DESIGN_CONSTITUTION.md)
- [设计知识地图](./DESIGN_KNOWLEDGE_MAP.md)
- [设计领域规范索引](./design-constitution/README.md)
- [来源登记](./design-constitution/11-source-register.md)
- [评估与证据](./design-constitution/10-evaluation-and-evidence.md)
- [决策记录模板](./DESIGN_DECISION_RECORD.md)
- [ui-lab-interaction-design Skill](../.agents/skills/ui-lab-interaction-design/SKILL.md)

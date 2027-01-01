# Design Decision Record（DDR）模板

用于记录重要组件选择、页面设计、交互增强、动效方案和 A/B 决策。简单任务可以省略不相关字段，但不能省略会影响业务正确性、许可、无障碍或安全的内容。

---

## 基本信息

- **DDR ID：**
- **日期：**
- **项目 / 页面：**
- **组件：**
- **决策状态：** DRAFT / REVIEWED / APPROVED / REJECTED
- **执行者：**
- **关联 Issue / Commit：**

## 1. User Goal — 用户目标

- 用户要完成什么任务？
- 主要用户和使用场景是什么？
- 成功结果是什么？
- 使用频率：高频 / 普通 / 低频
- 设备和输入方式：
- 用户明确约束：

## 2. Current State — 当前状态

- 当前组件和文件位置：
- 业务行为：
- Props / Slots / Events / States：
- 交互区域：
- 依赖：
- 已知问题：
- 代码事实（CODE_FACT）：
- 模型推断（INFERRED）：
- 未知（UNKNOWN）：

## 3. Foundation Choice — 基础组件选择

- 选择的 Foundation：
- 选择理由：
- 项目已有实现是否复用：
- 其他候选：
- 许可证和依赖检查：

## 4. Visual Assessment — 视觉评估

- 信息层级：
- 间距与布局：
- 字体与颜色：
- 深度与装饰：
- 内容密度：
- 空白 / 加载 / 错误状态：
- 证据和来源：

## 5. Information Architecture — 信息架构评估

- 用户任务路径：
- 导航和分组：
- 主要 / 次要操作：
- 认知负担：
- 需要渐进披露的内容：

## 6. Interaction Assessment — 交互评估

- 触发条件：
- 状态模型：
- 组件关系：
- 是否需要共享状态：
- 反馈：
- 取消 / 撤销 / 恢复：
- 冲突和边界：

## 7. Motion Specification — 动效规格

- 是否需要动效？为什么？
- 机制：None / Transition / Keyframes / Spring / Gesture / Stagger / Shared Layout
- 初始与目标状态：
- Duration / Easing / Spring：
- Transform Origin / 方向：
- 进入 / 退出：
- 中断 / 反向：
- 高频操作影响：
- Reduced Motion：

## 8. Accessibility & Responsive — 无障碍与响应式

- 键盘：
- 焦点：
- 辅助技术：
- 对比度 / 非颜色信息：
- 触控替代：
- 视口与布局：
- 缩放 / 横竖屏：
- WCAG 适用条款和测试范围：

## 9. Candidates & Rejected Options — 候选与淘汰

| 候选 | 兼容性 | 优势 | 风险 / 代价 | 结论 |
|---|---|---|---|---|
| | | | | |

- 被拒绝方案及理由：
- 是否存在“不增强”这一候选：

## 10. Recommendation — 最终建议

- 推荐方案：
- 设计理由：
- 适用场景：
- 不适用场景：
- Trade-offs：
- 置信度及其依据：

## 11. Provenance — 来源归因

- AUTHOR_EXPLICIT：
- UI_LAB_DERIVED：
- AI_EXPLORATION：
- 来源 URL / 章节 / 页码 / 标准条款：
- 许可证和素材来源：

## 12. Verification — 验证

- 单元测试：
- Chromium 行为测试：
- 键盘 / 触屏：
- Reduced Motion：
- 响应式：
- 业务回归：
- 性能测量：
- 人工视觉评审：
- 截图 / 视频 / 日志：
- 未验证事项：

## 13. Final Decision — 决策结果

- PASS / PARTIAL / FAIL：
- 批准人：
- 批准日期：
- 后续行动：
- 回滚方式：

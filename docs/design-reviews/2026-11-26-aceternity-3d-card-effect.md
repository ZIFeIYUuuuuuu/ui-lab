# Design Review — Aceternity 3D Card Effect

**Review ID:** DDR-UI-2026-11-26-001  
**Date:** 2026-11-26  
**Repository:** ZIFeIYUuuuuuu/ui-lab  
**Branch / commit reviewed:** ui-lab-v2 / 198717a  
**Target:** aceternity-ui/3d-card-effect  
**Local implementation:** apps/web/src/app/component-preview/implementations/tilt-card.tsx  
**Review type:** CODE_ONLY + existing test/evidence inspection  
**Fresh browser run:** Not performed in this review

## 1. Verdict

**IMPROVE — 保留当前 3D Tilt 方向，但暂不把现有证据解释为完整的 V2 设计验收。**

现有实现确实有可工作的指针双轴倾斜、离开复位和键盘/触屏可操作的切换按钮。宪章审查还发现两个具体问题：减少动态效果时仍可能发生指针驱动的 3D 旋转；“深度图层”按钮实际只给图形增加虚线轮廓，名称与行为不完全一致。

**Confidence:** MEDIUM-HIGH（源码和现有测试记录可检查；本次没有重新运行浏览器）。

## 2. User Goal and Component Role

这是 UI Lab 展厅中对 Aceternity 3D Card Effect 的独立演示，不是用户业务项目里的真实 Product Card。

- 主要目的：展示指针驱动的 3D 透视与卡片倾斜。
- 交互：桌面指针移动、指针离开复位；按钮切换图形提示状态。
- 分类：当前实现更接近一个可独立展示的 Enhancement Demo，不足以证明它可以不加判断地应用到所有 Card。
- 重要约束：不要把这个演示的兼容性外推到带购买、收藏、菜单等嵌套操作的真实商品卡片。

## 3. Evidence Inventory

| Evidence | Location | Establishes | Limitation |
|---|---|---|---|
| CODE_FACT | tilt-card.tsx:4-20 | 指针事件、角度计算、CSS 变量、按钮状态 | 不证明真实浏览器性能 |
| CODE_FACT | curated-motion.module.css:99-120 | 600px perspective、140ms ease-out、单个前景图形的 Z 位移、虚线轮廓状态 | 不证明所有视口观感 |
| CODE_FACT | curated-motion.module.css:133-137 | Reduced Motion 下移除过渡 | 没有在该规则中禁用指针驱动的角度变量 |
| TEST_EVIDENCE | curated-motion.spec.ts:102-123 | 测试断言指针倾斜、离开复位、Enter 切换、375px 触屏 tap 和 reduced-motion 下 transitionDuration 为 0s | 没有断言 reduced-motion 下指针移动不会改变 3D 角度 |
| TEST_EVIDENCE | quality-evidence.json:5-15 | 仓库记录了 Chromium Level 3 行为证据及窄屏测试引用 | 记录日期为 2026-11-23；不是本次重新执行 |
| CODE_FACT | public-reference.ts:44-50 | 来源演示地址、观察行为和 UI Lab 的实现差异 | 不能单凭此处记录推断完整许可证状态 |
| CODE_FACT | quality.ts:33-65 | 质量展示把 manifest 的 accessibility 布尔值映射成 verified | 该布尔值没有表达具体 WCAG 条款或测试范围 |

## 4. Eight-domain Assessment

| Domain | Status | Assessment |
|---|---|---|
| Visual Design | ISSUE | 演示有明确的暗色场景、图形主体和前后景，但“深度图层”状态只显示轮廓提示，没有形成可观察的多层深度变化。作为技术原语演示可以接受；作为精选高级视觉作品还不够完整。 |
| Interaction Design | ISSUE | 指针倾斜和离开复位已被现有 E2E 记录覆盖。按钮的 aria-pressed 状态有效，但“深度图层”与实际虚线轮廓变化不完全匹配。 |
| Motion Design | ISSUE | 140ms ease-out 和双轴角度有明确实现。Reduced Motion 只移除 transition，指针事件仍设置 pitch/yaw，尚未证明减少动态模式下静止。 |
| Information Architecture | N/A | 单个组件演示，不构成复杂导航或信息架构。 |
| Accessibility | ISSUE | 按钮有语义和 aria-pressed，现有测试包含 Enter 与触屏 tap。减少动态行为覆盖不完整；manifest 的 accessibility=true 不能被解释为完整 WCAG 2.2 AA 评估。 |
| Responsive Design | PASS（有限范围） | 现有证据记录 375px 触屏按钮操作和窄屏展厅测试。未证明所有移动设备、横屏和放大场景。 |
| UX States & Feedback | PASS（有限范围） | 图层按钮有 pressed 状态；不涉及异步业务状态。按钮标签仍需与实际视觉结果一致。 |
| Design Systems & Engineering | UNKNOWN | 直接写 CSS 变量避免了每帧 React state 更新；但本次没有性能 trace、长时间运行或多设备测量。不能据此宣称性能已充分验证。 |

## 5. Findings

### P1 — Reduced Motion 没有明确禁用指针驱动的倾斜

**Evidence**

- tilt-card.tsx:6-13 只检查 pointerMotion 和 pointerType 是否为 touch，然后持续设置 --pitch 与 --yaw。
- curated-motion.module.css:133-137 只对 .tiltCard 设置 transition: none。
- curated-motion.spec.ts:114-120 在 reduced-motion 环境中检查的是 transitionDuration 为 0s，没有验证指针移动时 transform 是否保持中性。

**Impact**

减少动态效果的用户仍可能看到卡片随指针突然旋转，只是没有平滑过渡。移除过渡并不等于移除运动。

**Recommendation**

在减少动态模式下禁用指针角度更新并清除已有变量，或提供经过验证的静态降级。保留按钮和内容，不要因为减少动态而丢失功能。

**Verification**

在 prefers-reduced-motion: reduce 下移动指针，断言 pitch/yaw 不发生非零变化，卡片保持中性；在 no-preference 下继续验证倾斜和离开复位。

**Confidence:** HIGH。

### P2 — “深度图层”按钮的名称与实际效果不一致

**Evidence**

- tilt-card.tsx:5、15、18：按钮状态名为 layers，按钮文本为“深度图层”，并使用 aria-pressed。
- curated-motion.module.css:119：状态只给 .tiltGraphic 添加 2px dashed outline 和 outline-offset。

**Impact**

用户会预期开关真正显示或隐藏深度图层，但实际只出现一圈虚线。视觉反馈没有完整兑现控件名称。

**Recommendation**

二选一：
1. 如果它只是辅助查看轮廓，将按钮改成“显示图层边界”或更准确的描述。
2. 如果目标是演示深度层，真正增加可区分的前、中、后景层，并让状态切换改变这些层的空间关系。

不要只为让效果更炫而添加无关粒子或光束。

**Verification**

检查按钮文本、aria-pressed 和视觉变化是否表达同一状态；用键盘和触屏分别操作。

**Confidence:** HIGH。

### P2 — 指针响应区域是整个 Stage，而不是 Card 本身

**Evidence**

- tilt-card.tsx:6：onPointerMove 和 onPointerLeave 绑定在 section.tiltStage。
- tilt-card.tsx:8-10：角度根据 Stage 的 getBoundingClientRect() 计算。
- curated-motion.module.css:99、106：Stage 最大宽度 420px，Card 最大宽度 13rem。

**Impact**

卡片外侧的空白区域也会驱动卡片倾斜。若设计意图是“指针在卡片上移动时产生 Tilt”，当前响应区域比可见卡片更大，反馈目标不够明确。

**Recommendation**

先确认交互意图。若仅希望卡片响应指针，将事件和坐标计算绑定到卡片本身；若希望整个展示区域作为交互舞台，则应在视觉上表达这一热区，并增加对应测试。

**Verification**

在卡片内部、卡片外的 Stage 空白处和 Stage 外分别移动指针，确认行为符合明确的交互区域定义。

**Confidence:** MEDIUM。

### P2 — “accessibility verified” 的证据范围可能被过度解读

**Evidence**

- quality-evidence.json:5-15 记录 accessibility=true。
- quality.ts:33-65 将该布尔值直接映射为 accessibilityStatus: verified。
- 当前引用的 3D Card 测试主要验证 Enter、tap 和 reduced-motion transitionDuration，没有展示完整屏幕阅读器、焦点顺序、对比度或 WCAG 条款评估。

**Impact**

用户可能把“有键盘和触屏测试”误解成“已经完成无障碍审核”，使展示状态比实际证据更强。

**Recommendation**

将质量证据拆分为可核验的具体行为，例如 keyboardVerified、touchVerified、reducedMotionVerified、screenReaderReviewed、wcagCriteriaReviewed。不要用一个布尔值代表完整无障碍合规。

**Verification**

检查每个 verified 状态都能链接到具体测试或人工审核记录；未覆盖的项目继续显示 pending。

**Confidence:** HIGH。

## 6. Candidate Decision

| Candidate | Benefit | Trade-off | Decision |
|---|---|---|---|
| 保留现有 3D Tilt，补齐减少动态与语义 | 最小改动，保留现有展示 | 需要补测试和状态契约 | 推荐 |
| 增加真正的多层深度结构 | 更符合“深度图层”的预期，也更能展示高级视觉价值 | 增加实现和性能成本 | 作为第二个独立增强方向 |
| 添加 Spotlight、Beam、粒子 | 视觉更复杂 | 没有解决当前交互语义问题，可能增加噪声 | 不推荐 |

## 7. Recommended Design Decision

**保留 3D Tilt 的核心机制，不急着堆叠其他效果。**

优先顺序：

1. 修复 Reduced Motion 下的指针驱动旋转。
2. 修正“深度图层”按钮名称，或真正实现深度层切换。
3. 明确 Stage 与 Card 的指针响应区域。
4. 将无障碍证据从单一布尔值改成具体行为证据。
5. 补齐快速反向、失焦、触屏和减少动态的浏览器验收。

**不建议**仅为了让它看起来更高级而添加 Spotlight、Border Beam 或 Magnetic。

## 8. Verification Plan

| Test | Expected |
|---|---|
| Desktop pointer move | no-preference 下卡片角度连续变化 |
| Pointer leave | 卡片回到中性状态 |
| Reduced Motion + pointer move | 卡片保持中性，不发生指针驱动的旋转 |
| Keyboard Enter / Space | 图层提示按钮可切换，pressed 状态准确 |
| Touch 375px | 触屏操作不依赖 Hover |
| Stage whitespace | 响应范围符合明确设计意图 |
| Focus / screen reader | 控件名称、状态和焦点可理解 |
| Performance trace | 记录目标设备上的帧间隔与主线程情况 |

## 9. Evidence Gaps

- 本次未启动本地应用或重新运行 Chromium。
- 现有浏览器证据记录日期为 2026-11-23。
- 没有本次性能 trace。
- 没有完整屏幕阅读器和 WCAG 2.2 AA 评估。
- 没有真机和其他浏览器验证。

因此本报告是源码和历史测试证据驱动的设计审查，不是最终人工视觉验收。

## 10. Does the Constitution Help?

本例说明宪章能够产出具体的代码级判断，而不是只要求“更高级”：

- Motion + Accessibility 联合检查，发现 Reduced Motion 只关闭过渡，没有关闭指针驱动的旋转。
- Interaction + UX States 联合检查，发现“深度图层”名称与虚线轮廓行为不匹配。
- Evidence 规则发现 accessibility 布尔状态不能代替完整 WCAG 评估。
- Component Selection 规则避免为了视觉复杂度继续叠加无关动效。

**结论：宪章在本例中有实际价值；下一步应修复这些问题，再通过真实浏览器复验，而不是仅凭本次静态审查宣布组件合格。**

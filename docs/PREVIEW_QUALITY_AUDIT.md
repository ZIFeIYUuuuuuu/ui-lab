# P2-5.2.3 组件预览质量审计

## 基线 1d0526c

Chromium 逐项打开了 39 个实现页面。39 个均返回 HTTP 200，未捕获页面异常，380 px 视口的页面宽度均为 380 px。DOM 探针记录实际示例和控件数；已有 Chromium 交互验收见 `tests/e2e/inline-showcase.spec.ts`、`tests/e2e/motion-gallery.spec.ts` 和 `tests/e2e/preview-engine.spec.ts`。基线统一暂列 Level 1。更高等级须有状态、输入、响应式及适用动效的证据。控件数含隐藏输入与用于播放的控件。

Registry 测试核对 127 条记录的提交和许可证据，并验证已引入文件与 Registry 源码哈希。Level 0 的条目保留官方定位与缺口，证据来源独立于质量等级。

| 组件 ID | 来源与预览状态 | 等级 | 视觉与交互证据 | 动效 | 无障碍与响应式 | 来源证据 | 缺口与计划 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `base-ui/accordion` | UI_LAB_ADAPTED · 已渲染 | 1 | 发布要求 / 协作范围。控件 2 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/accordion) | P0 · 补齐单开、多开及实际发布章节 |
| `base-ui/autocomplete` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/autocomplete) | P1 · 接入已许可版本和专用示例 |
| `base-ui/avatar` | UI_LAB_ADAPTED · 已渲染 | 1 | 林。控件 0 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/avatar) | P1 · 补齐默认场景与实际交互或动效证据 |
| `base-ui/button` | UI_LAB_ADAPTED · 已渲染 | 1 | 执行操作 0。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/button) | P1 · 补齐默认场景与实际交互或动效证据 |
| `base-ui/checkbox` | UI_LAB_ADAPTED · 已渲染 | 1 | 订阅更新。控件 2 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/checkbox) | P0 · 补齐说明、尺寸、禁用、焦点与可读状态 |
| `base-ui/checkbox-group` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/checkbox-group) | P0 · 接入 Base UI 父子选择、混合状态与计数 |
| `base-ui/collapsible` | UI_LAB_ADAPTED · 已渲染 | 1 | 显示部署详情。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/collapsible) | P0 · 补齐真实部署内容、箭头与高度过渡 |
| `base-ui/combobox` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/combobox) | P1 · 接入已许可版本和专用示例 |
| `base-ui/context-menu` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/context-menu) | P1 · 接入已许可版本和专用示例 |
| `base-ui/dialog` | UI_LAB_ADAPTED · 已渲染 | 1 | 打开设置。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/dialog) | P1 · 补齐默认场景与实际交互或动效证据 |
| `base-ui/menu` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/menu) | P1 · 接入已许可版本和专用示例 |
| `base-ui/menubar` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/menubar) | P1 · 接入已许可版本和专用示例 |
| `base-ui/navigation-menu` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/navigation-menu) | P1 · 接入已许可版本和专用示例 |
| `base-ui/number-field` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/number-field) | P1 · 接入已许可版本和专用示例 |
| `base-ui/popover` | UI_LAB_ADAPTED · 已渲染 | 1 | 查看同步详情。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/popover) | P0 · 验证定位方向、溢出翻转及关闭归焦 |
| `base-ui/preview-card` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/preview-card) | P1 · 接入已许可版本和专用示例 |
| `base-ui/progress` | UI_LAB_ADAPTED · 已渲染 | 1 | 上传进度 / 40% / x。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/progress) | P0 · 补齐上传阶段、进度和完成反馈 |
| `base-ui/radio-group` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/radio-group) | P1 · 接入已许可版本和专用示例 |
| `base-ui/scroll-area` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/scroll-area) | P1 · 接入已许可版本和专用示例 |
| `base-ui/select` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/select) | P1 · 接入已许可版本和专用示例 |
| `base-ui/slider` | UI_LAB_ADAPTED · 已渲染 | 1 | 预览音量 / 40。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/slider) | P0 · 补齐范围、键盘、拖拽和禁用 |
| `base-ui/switch` | UI_LAB_ADAPTED · 已渲染 | 1 | 接收通知。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/switch) | P1 · 补齐默认场景与实际交互或动效证据 |
| `base-ui/tabs` | UI_LAB_ADAPTED · 已渲染 | 1 | 概览 / 历史 / 当前版本 · 已发布。控件 2 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/tabs) | P1 · 补齐默认场景与实际交互或动效证据 |
| `base-ui/toggle` | UI_LAB_ADAPTED · 已渲染 | 1 | ★ 收藏。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/toggle) | P1 · 补齐默认场景与实际交互或动效证据 |
| `base-ui/toolbar` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://base-ui.com/react/components/toolbar) | P1 · 接入已许可版本和专用示例 |
| `base-ui/tooltip` | UI_LAB_ADAPTED · 已渲染 | 1 | 同步状态。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://base-ui.com/react/components/tooltip) | P0 · 补齐多目标、键盘、延迟及连续切换 |
| `cult-ui/gradient-heading` | UI_LAB_ADAPTED · 已渲染 | 1 | 色彩层级。控件 0 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://www.cult-ui.com/docs/components/gradient-heading) | P0 · 补齐默认场景与实际交互或动效证据 |
| `cult-ui/shift-card` | UI_LAB_ADAPTED · 已渲染 | 1 | 发布检查 / 预览与文档已更新 / 最近同步 · 今天。控件 1 个 | HOVER | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://www.cult-ui.com/docs/components/shift-card) | P0 · 补齐默认场景与实际交互或动效证据 |
| `cult-ui/texture-card` | UI_LAB_ADAPTED · 已渲染 | 1 | 纹理卡片 / 浅层边框与背景纹理。控件 0 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://www.cult-ui.com/docs/components/texture-card) | P1 · 补齐默认场景与实际交互或动效证据 |
| `magic-ui/animated-beam` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/animated-beam) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/animated-gradient-text` | UI_LAB_ADAPTED · 已渲染 | 1 | 色彩流动 / 暂停 / 重播。控件 2 个 | AUTO | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://magicui.design/docs/components/animated-gradient-text) | P0 · 补齐默认场景与实际交互或动效证据 |
| `magic-ui/animated-list` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/animated-list) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/animated-shiny-text` | UI_LAB_ADAPTED · 已渲染 | 1 | 探索细节 / 暂停 / 重播。控件 2 个 | AUTO | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://magicui.design/docs/components/animated-shiny-text) | P0 · 补齐默认场景与实际交互或动效证据 |
| `magic-ui/aurora-text` | UI_LAB_ADAPTED · 已渲染 | 1 | 晨光掠影 / 晨光掠影 / 暂停。控件 2 个 | AUTO | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://magicui.design/docs/components/aurora-text) | P0 · 补齐默认场景与实际交互或动效证据 |
| `magic-ui/blur-fade` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/blur-fade) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/border-beam` | UI_LAB_ADAPTED · 已渲染 | 1 | 沿边缘流动的光带 / 暂停 / 重播。控件 2 个 | AUTO | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://magicui.design/docs/components/border-beam) | P0 · 统一边缘轨迹动画控制 |
| `magic-ui/dock` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/dock) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/hyper-text` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/hyper-text) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/interactive-grid-pattern` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/interactive-grid-pattern) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/magic-card` | UPSTREAM_SOURCE · 已渲染 | 1 | 指针聚光预览 / 移过卡面，观察聚光的位置变化。。控件 0 个 | HOVER | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://magicui.design/docs/components/magic-card) | P0 · 补齐默认场景与实际交互或动效证据 |
| `magic-ui/marquee` | UI_LAB_ADAPTED · 已渲染 | 1 | 设计练习：结构、排版、动效和色彩。 / 结构 / 排版。控件 2 个 | AUTO | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://magicui.design/docs/components/marquee) | P0 · 用真实内容卡及反向控制验证无缝 |
| `magic-ui/meteors` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/meteors) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/number-ticker` | UI_LAB_ADAPTED · 已渲染 | 1 | 4 项已整理 / 重播。控件 1 个 | ONCE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://magicui.design/docs/components/number-ticker) | P0 · 补齐默认场景与实际交互或动效证据 |
| `magic-ui/ripple` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/ripple) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/shimmer-button` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/shimmer-button) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/shine-border` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/shine-border) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/sparkles-text` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/sparkles-text) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/text-reveal` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/text-reveal) | P1 · 接入已许可版本和专用示例 |
| `magic-ui/word-rotate` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://magicui.design/docs/components/word-rotate) | P1 · 接入已许可版本和专用示例 |
| `motion-primitives/animated-background` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/animated-background/page.mdx) | P1 · 接入已许可版本和专用示例 |
| `motion-primitives/animated-group` | UI_LAB_ADAPTED · 已渲染 | 1 | 结构 / 间距 / 色彩。控件 1 个 | ONCE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/animated-group/page.mdx) | P0 · 引入按序排列的实用功能卡片 |
| `motion-primitives/animated-number` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/animated-number/page.mdx) | P1 · 接入已许可版本和专用示例 |
| `motion-primitives/border-trail` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/border-trail/page.mdx) | P1 · 接入已许可版本和专用示例 |
| `motion-primitives/infinite-slider` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/infinite-slider/page.mdx) | P1 · 接入已许可版本和专用示例 |
| `motion-primitives/magnetic` | UI_LAB_ADAPTED · 已渲染 | 1 | 收藏组件。控件 1 个 | HOVER | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/magnetic/page.mdx) | P0 · 补齐默认场景与实际交互或动效证据 |
| `motion-primitives/morphing-dialog` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/morphing-dialog/page.mdx) | P2 · 核验公开演示并独立实现 |
| `motion-primitives/sliding-number` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/sliding-number/page.mdx) | P1 · 接入已许可版本和专用示例 |
| `motion-primitives/spotlight` | UI_LAB_ADAPTED · 已渲染 | 1 | 聚光装饰 / 移动鼠标观察容器内光斑。。控件 0 个 | HOVER | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/spotlight/page.mdx) | P0 · 补齐默认场景与实际交互或动效证据 |
| `motion-primitives/text-effect` | UI_LAB_ADAPTED · 已渲染 | 1 | 让文字逐步出现 / 让文字逐步出现 / 重播。控件 1 个 | ONCE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/text-effect/page.mdx) | P0 · 扩成标题、副标题、说明并保持读序 |
| `motion-primitives/text-loop` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/text-loop/page.mdx) | P1 · 接入已许可版本和专用示例 |
| `motion-primitives/text-scramble` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/text-scramble/page.mdx) | P1 · 接入已许可版本和专用示例 |
| `motion-primitives/text-shimmer` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://github.com/ibelick/motion-primitives/blob/120f64f6ca60348e251f929e9c81f11ccbe45eda/app/docs/text-shimmer/page.mdx) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/accordion` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/accordion) | P1 · 补齐单开、多开及实际发布章节 |
| `radix-ui/alert-dialog` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/alert-dialog) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/avatar` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/avatar) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/checkbox` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/checkbox) | P1 · 补齐说明、尺寸、禁用、焦点与可读状态 |
| `radix-ui/collapsible` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/collapsible) | P1 · 补齐真实部署内容、箭头与高度过渡 |
| `radix-ui/context-menu` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/context-menu) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/dialog` | UI_LAB_ADAPTED · 已渲染 | 1 | 打开确认对话框。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://www.radix-ui.com/primitives/docs/components/dialog) | P1 · 补齐默认场景与实际交互或动效证据 |
| `radix-ui/dropdown-menu` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/dropdown-menu) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/hover-card` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/hover-card) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/label` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/label) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/menubar` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/menubar) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/navigation-menu` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/navigation-menu) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/popover` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/popover) | P1 · 验证定位方向、溢出翻转及关闭归焦 |
| `radix-ui/progress` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/progress) | P1 · 补齐上传阶段、进度和完成反馈 |
| `radix-ui/radio-group` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/radio-group) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/scroll-area` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/scroll-area) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/select` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/select) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/separator` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/separator) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/slider` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/slider) | P1 · 补齐范围、键盘、拖拽和禁用 |
| `radix-ui/switch` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/switch) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/tabs` | UI_LAB_ADAPTED · 已渲染 | 1 | 概览 / 动态 / 项目就绪，所有检查已通过。。控件 2 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://www.radix-ui.com/primitives/docs/components/tabs) | P1 · 补齐默认场景与实际交互或动效证据 |
| `radix-ui/toast` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/toast) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/toggle` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/toggle) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/toolbar` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://www.radix-ui.com/primitives/docs/components/toolbar) | P1 · 接入已许可版本和专用示例 |
| `radix-ui/tooltip` | UI_LAB_ADAPTED · 已渲染 | 1 | 快捷键。控件 1 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://www.radix-ui.com/primitives/docs/components/tooltip) | P0 · 补齐多目标、键盘、延迟及连续切换 |
| `shadcn-ui/accordion` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/accordion) | P2 · 补齐单开、多开及实际发布章节 |
| `shadcn-ui/alert` | UI_LAB_ADAPTED · 已渲染 | 1 | 同步完成 / 所有项目已更新到最新版本。。控件 0 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://ui.shadcn.com/docs/components/radix/alert) | P1 · 补齐默认场景与实际交互或动效证据 |
| `shadcn-ui/alert-dialog` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/alert-dialog) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/aspect-ratio` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/aspect-ratio) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/avatar` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/avatar) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/badge` | UI_LAB_ADAPTED · 已渲染 | 1 | 已发布 / 草稿 / 待审核。控件 0 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://ui.shadcn.com/docs/components/radix/badge) | P1 · 补齐默认场景与实际交互或动效证据 |
| `shadcn-ui/breadcrumb` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/breadcrumb) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/button` | UPSTREAM_SOURCE · 已渲染 | 1 | 预览状态  / Default / Hover。控件 2 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://ui.shadcn.com/docs/components/radix/button) | P1 · 补齐默认场景与实际交互或动效证据 |
| `shadcn-ui/calendar` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/calendar) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/card` | UPSTREAM_SOURCE · 已渲染 | 1 | 项目概览 / 查看项目的最新状态。 / 当前版本 1.0。控件 1 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://ui.shadcn.com/docs/components/radix/card) | P1 · 补齐默认场景与实际交互或动效证据 |
| `shadcn-ui/carousel` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/carousel) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/checkbox` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/checkbox) | P2 · 补齐说明、尺寸、禁用、焦点与可读状态 |
| `shadcn-ui/collapsible` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/collapsible) | P1 · 补齐真实部署内容、箭头与高度过渡 |
| `shadcn-ui/command` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/command) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/context-menu` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/context-menu) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/dialog` | UI_LAB_RECREATED · 已渲染 | 1 | 打开资料对话框。控件 6 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://ui.shadcn.com/docs/components/radix/dialog) | P2 · 补齐默认场景与实际交互或动效证据 |
| `shadcn-ui/dropdown-menu` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/dropdown-menu) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/empty` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/empty) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/hover-card` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/hover-card) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/input` | UI_LAB_ADAPTED · 已渲染 | 1 | 项目名称。控件 1 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://ui.shadcn.com/docs/components/radix/input) | P1 · 补齐默认场景与实际交互或动效证据 |
| `shadcn-ui/input-otp` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/input-otp) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/menubar` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/menubar) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/navigation-menu` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/navigation-menu) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/pagination` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/pagination) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/popover` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/popover) | P1 · 验证定位方向、溢出翻转及关闭归焦 |
| `shadcn-ui/progress` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/progress) | P1 · 补齐上传阶段、进度和完成反馈 |
| `shadcn-ui/radio-group` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/radio-group) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/resizable` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/resizable) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/scroll-area` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/scroll-area) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/select` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/select) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/separator` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/separator) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/sheet` | UI_LAB_RECREATED · 已渲染 | 1 | 打开发布面板。控件 2 个 | INTERACTIVE | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://ui.shadcn.com/docs/components/radix/sheet) | P2 · 补齐默认场景与实际交互或动效证据 |
| `shadcn-ui/skeleton` | UI_LAB_ADAPTED · 已渲染 | 1 | 可见骨架形状。控件 0 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://ui.shadcn.com/docs/components/radix/skeleton) | P1 · 补齐默认场景与实际交互或动效证据 |
| `shadcn-ui/slider` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/slider) | P1 · 补齐范围、键盘、拖拽和禁用 |
| `shadcn-ui/sonner` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/toast) | P2 · 核验公开演示并独立实现 |
| `shadcn-ui/switch` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/switch) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/table` | UI_LAB_ADAPTED · 已渲染 | 1 | 版本 状态 / 1.2 已发布 / 1.3 待审核。控件 0 个 | STATIC | 380 px 无横向溢出。逐项键盘 / 触屏待复核 | [官方定位](https://ui.shadcn.com/docs/components/radix/table) | P1 · 补齐默认场景与实际交互或动效证据 |
| `shadcn-ui/textarea` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/textarea) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/toggle` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/toggle) | P1 · 接入已许可版本和专用示例 |
| `shadcn-ui/toggle-group` | UNAVAILABLE · 不可用 | 0 | 待接入 | — | 待验证 | [官方定位](https://ui.shadcn.com/docs/components/radix/toggle-group) | P1 · 接入已许可版本和专用示例 |


## P2-5.2.3 验收记录

127 条记录均有明确状态，53 个有站内实现。质量等级与来源分开记录。Level 1 已跑通窄屏渲染，具体组件状态、键盘或视觉表现仍需专项证据。Level 2、3 证据覆盖各自行文所列核心行为。无障碍验证依据 Chromium 的可访问角色、键盘、可见焦点或读序断言。真机、读屏器和其他浏览器待验。

| 等级 | 数量 |
| --- | ---: |
| Level 0 | 74 |
| Level 1 | 29 |
| Level 2 | 16 |
| Level 3 | 8 |


每个 Level 2 或 3 的记录都给出可复现的浏览器断言。实际用例位于 `tests/e2e/preview-quality.spec.ts`、`tests/e2e/motion-gallery.spec.ts` 与 `tests/e2e/preview-engine.spec.ts`。

| 组件 ID | 质量 | 来源 | 浏览器证据 |
| --- | --- | --- | --- |
| `base-ui/accordion` | 2 | UI_LAB_ADAPTED | 单开与多开；键盘展开及内容分组 |
| `base-ui/avatar` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/button` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/checkbox` | 2 | UI_LAB_ADAPTED | 键盘与点击切换；禁用与状态提示 |
| `base-ui/checkbox-group` | 2 | UI_LAB_ADAPTED | 部分选中、全选、取消全选和计数；禁用选项 |
| `base-ui/collapsible` | 2 | UI_LAB_ADAPTED | 内容随高度打开和关闭；键盘与减少动态效果 |
| `base-ui/context-menu` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/dialog` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/menu` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/menubar` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/navigation-menu` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/popover` | 2 | UI_LAB_ADAPTED | 实际定位翻转；点击外部、Escape 与归焦 |
| `base-ui/preview-card` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/progress` | 2 | UI_LAB_ADAPTED | 进度分段、完成及再次上传 |
| `base-ui/radio-group` | 2 | UI_LAB_ADAPTED | 键盘单选与状态反馈 |
| `base-ui/select` | 2 | UI_LAB_ADAPTED | 键盘展开与选择 |
| `base-ui/slider` | 2 | UI_LAB_ADAPTED | 指针拖动、范围、方向键及禁用 |
| `base-ui/switch` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/tabs` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/toggle` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `base-ui/tooltip` | 2 | UI_LAB_ADAPTED | 悬停延迟、键盘聚焦与连续切换；描述关联 |
| `cult-ui/gradient-heading` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `cult-ui/shift-card` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `cult-ui/texture-card` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `magic-ui/animated-gradient-text` | 3 | UI_LAB_ADAPTED | 默认播放与字形内颜色变化；减少动态效果 |
| `magic-ui/animated-shiny-text` | 3 | UI_LAB_ADAPTED | 轨迹位移与窄高光；减少动态效果 |
| `magic-ui/aurora-text` | 3 | UI_LAB_ADAPTED | 多色渐变持续变化；减少动态效果 |
| `magic-ui/border-beam` | 3 | UI_LAB_ADAPTED | 连续边框轨迹、悬停与离屏暂停；截图变化及减少动态效果 |
| `magic-ui/magic-card` | 1 | UPSTREAM_SOURCE | 可见内容与 375 px 横向边界 |
| `magic-ui/marquee` | 3 | UI_LAB_ADAPTED | 实际平移、反向、悬停暂停和无横向溢出；减少动态效果 |
| `magic-ui/number-ticker` | 3 | UI_LAB_ADAPTED | 从初值到终值、手动重播；减少动态效果 |
| `motion-primitives/animated-group` | 3 | UI_LAB_ADAPTED | 错峰入场、终态保留及重播；减少动态效果 |
| `motion-primitives/magnetic` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `motion-primitives/spotlight` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `motion-primitives/text-effect` | 3 | UI_LAB_ADAPTED | 逐字模糊揭示、终态保留及阅读顺序；减少动态效果 |
| `radix-ui/alert-dialog` | 2 | UI_LAB_ADAPTED | 取消初始焦点与确认反馈 |
| `radix-ui/dialog` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `radix-ui/hover-card` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `radix-ui/tabs` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `radix-ui/toast` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `radix-ui/tooltip` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `shadcn-ui/alert` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `shadcn-ui/badge` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `shadcn-ui/breadcrumb` | 2 | UI_LAB_RECREATED | 披露、Escape、归焦及当前位置 |
| `shadcn-ui/button` | 1 | UPSTREAM_SOURCE | 可见内容与 375 px 横向边界 |
| `shadcn-ui/card` | 1 | UPSTREAM_SOURCE | 可见内容与 375 px 横向边界 |
| `shadcn-ui/checkbox` | 2 | UI_LAB_RECREATED | 点击、Space、禁用和状态反馈 |
| `shadcn-ui/dialog` | 2 | UI_LAB_RECREATED | 初始焦点、循环、编辑与焦点归还 |
| `shadcn-ui/input` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `shadcn-ui/resizable` | 2 | UI_LAB_ADAPTED | 方向键及指针调整实际分栏 |
| `shadcn-ui/sheet` | 2 | UI_LAB_RECREATED | 触摸触发、键盘关闭、归焦及静态过渡 |
| `shadcn-ui/skeleton` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |
| `shadcn-ui/table` | 1 | UI_LAB_ADAPTED | 可见内容与 375 px 横向边界 |


剩余 74 条 Level 0 保持基线逐项表中的证据与原因。61 条可读源码待接入，13 条仅元数据的公开演示检查与缺口见[预览覆盖矩阵](PREVIEW_COVERAGE_MATRIX.md)。

### 动效策略与性能

53 个站内预览包括 AUTO 5、HOVER 4、ONCE 3、INTERACTIVE 31、STATIC 10。AUTO 名额上限仍为 4，依据精选身份和可见比例重新分配。iframe 只在视口附近加载，离开预载区时释放。Border Beam 使用单一 CSS 动画沿边缘前进，悬停和离屏冻结当前轨迹，减少动态效果时保留静态样式。

| Chromium 1440 × 960 生产构建 | 单独运行展厅用例 | 双 worker 完整回归 |
| --- | ---: | ---: |
| 127 条进入 DOM | 649 ms | 885 ms |
| 首个实时预览可见 | 1.22 s | 3.61 s |
| 依次访问 21 个代表预览 | 7.32 s | 11.98 s |
| 首屏 iframe | 6 | 6 |
| 滚动 iframe 峰值 | 11 | 11 |
| 首屏同时运行的 AUTO | 2 | 2 |
| 结束采样时运行的动画 | 0 | 0 |
| 主页面长任务数 | 8 | 18 |
| 离开展厅后 iframe | 0 | 0 |

单独用例的首个预览比 P2-5.2.2 的 1.02 s 样本约慢 0.2 s，iframe 峰值从 10 上升到 11。本次仍有首屏加载耗时。复现命令为 `pnpm test:e2e tests/e2e/inline-showcase.spec.ts -g '127 Registry entries' --workers=1`。

Chromium 的剧本覆盖本次重点组件与既有指针追踪、故障恢复和用户项目只读路径。Border Beam 截图与不同帧位移由测试写入 `test-results`。人工验收重点为 Checkbox Group 的全选状态、Collapsible / Accordion 展开过程、Border Beam 暂停，以及 Marquee 的连续滚动和反向。

可见性测试在 Chromium 中注入 `document.hidden` 变化并触发真实应用监听，验证暂停与恢复。自动化 Chrome 在前后台标签切换探针中仍报告 `visible`，真实浏览器标签切换留作人工验收。

最终类型检查与生产构建通过。Vitest 通过 103 项，有 12 项按环境跳过。完整 Chromium 回归通过 33 项，跳过 1 项需要登录的 Codex 用例；加入可见性事件断言后，该 Chromium 用例单独复验通过。

## P2-5.2.5 当前预览

上文各快照数据记录对应历史提交。当前数量以 [组件审计 JSON](http://127.0.0.1:3000/api/component-curation) 的 `summary` 为准。精选必须达到 Level 2 或 3，并通过来源与许可门槛。Level 2/3 证据由成功的 Chromium 测试报告生成，预览卡详情列出实际可复验的行为。

| 新预览 | 实现及已观察差异 |
| --- | --- |
| Magic UI Dock | 固定版本 MIT 源码适配，保留距离驱动、弹簧和归位。加入原创工具状态与触屏静态选择。 [官方 Demo](https://magicui.design/docs/components/dock) |
| Motion Primitives Morphing Dialog | Chromium 观察缩略卡片进入详情与遮罩，Escape 后退出。站内用原生 dialog 和几何动画，原创潮汐场景、缓动与焦点归还。 [官方 Demo](https://motion-primitives.com/docs/morphing-dialog) |
| React Bits Blur Text | Chromium 重播采样到首词先从模糊中出现。站内为自主中文排版、CSS 动画和无动效读序。 [官方 Demo](https://reactbits.dev/text-animations/blur-text) |
| React Bits Threads | Chromium Canvas 两帧有像素差，同一期间的指针影响无法从时间变化中单独量化。站内用原创 SVG 等高线与独立纵向指针偏移，支持暂停。 [官方 Demo](https://reactbits.dev/backgrounds/threads) |
| Aceternity 3D Card Effect | Chromium 观测到指针触发旋转矩阵、离开后变回初始方向。站内为原创轨道卡片、键盘图层提示与触屏按钮，角度及速度为 UI Lab 设计。 [官方 Demo](https://ui.aceternity.com/components/3d-card-effect) |
| Aceternity Spotlight | Chromium 采样到入场光束透明度从 0 到接近 1，伴随位移。站内以 CSS 暖光渲染原创场景，附重播与静态终态。 [官方 Demo](https://ui.aceternity.com/components/spotlight) |

公开参考通过本机 `~/.codex/skills/frontend-recreation/SKILL.md` 记录触发、可见变化、实现选择及限制。受限源码、品牌图与付费素材均未进入独立实现。性能用例在 375 px Chromium 下逐个检查第三方请求、运行错误、宽度和动画帧采样。真机和跨浏览器表现仍待复核。

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright test --workers=2 --reporter=json > /tmp/ui-lab-chromium.json
node scripts/record-preview-evidence.mjs /tmp/ui-lab-chromium.json
```

更新报告后重新构建，用 `/api/component-curation` 对照新质量分布。Chromium 像素、位移、开合和焦点断言与目录覆盖检查分别运行。可登录本机 Codex 的项目端到端用例需要额外环境配置。

本次 Chromium 全量回归通过 44 项，跳过 1 项需本机登录的测试。1440 × 960 展厅测试首个实时预览约 593 ms，滚动过程中 iframe 峰值 9 个，离开后降为 0。五个独立演示的 375 px 初始场景采样中，20 帧内最大帧间隔为 18–19 ms，外部资源请求及运行异常均为 0。该采样反映本机 Chromium 的一次运行。

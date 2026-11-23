# P2-5.2.3 组件预览质量审计

## 基线 1d0526c

Chromium 逐项打开了 39 个实现页面。39 个均返回 HTTP 200，未捕获页面异常，380 px 视口的页面宽度均为 380 px。DOM 探针记录实际示例和控件数；已有 Chromium 交互验收见 `tests/e2e/inline-showcase.spec.ts`、`tests/e2e/motion-gallery.spec.ts` 和 `tests/e2e/preview-engine.spec.ts`。基线统一暂列 Level 1。更高等级须有状态、输入、响应式及适用动效的证据。控件数含隐藏输入与用于播放的控件。

Registry 测试核对 127 条记录的提交和许可证据，并验证已引入文件与 Registry 源码哈希。Level 0 的条目保留官方定位与缺口，证据来源独立于质量等级。

| 组件 ID | 来源与预览状态 | 等级 | 视觉与交互证据 | 动效 | 无障碍与响应式 | 源来源 | 缺口与计划 |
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

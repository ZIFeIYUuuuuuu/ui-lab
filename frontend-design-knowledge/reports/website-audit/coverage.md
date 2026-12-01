# 审查覆盖

基线：第二批建设前，10 个单元、31 个入口。来源文件与网站代码哈希在 ../phase-2-baseline.json。浏览器 Chrome 158.0.8127.37；鼠标与键盘，1440×1000、900×900、390×900、320×900。

- 首页、分类筛选与搜索：EXECUTED
- 文章、源码、正反切换 principle/action-hierarchy：EXECUTED
- 文章、源码、正反切换 principle/functional-motion：EXECUTED
- 文章、源码、正反切换 principle/frequent-actions：EXECUTED
- 文章、源码、正反切换 principle/calibrate-design-language：EXECUTED
- 文章、源码、正反切换 pattern/floating-drawer：EXECUTED
- 文章、源码、正反切换 pattern/stacked-toast：EXECUTED
- 文章、源码、正反切换 interaction/hover-fill：EXECUTED
- 文章、源码、正反切换 interaction/drawer-dismiss：EXECUTED
- 文章、源码、正反切换 interaction/dialog-click-origin：EXECUTED
- 文章、源码、正反切换 interaction/css-hover-fill：EXECUTED
- 移动和平板、窄屏首页与全部详情溢出：EXECUTED
- 推荐与反例独立入口、Focus 与参数：EXECUTED
- 文章阅读定位与相关知识入口：EXECUTED

详情附加操作：推荐 Drawer 打开、滚动、保存和 Esc；Toast 连发、展开与撤销。推荐和反例独立入口共 20 个均打开并检查 Focus；详情视图的推荐/反例/对照全部切换。

范围说明：本次对全部第一批文章做模板与可达性检查，按页面类型选择 6 个长文章截图；没有重做第一批完整功能验收。未对每个反例重放全部复杂手势，未用触摸真机、Safari、Firefox 或读屏。Loading 不适用：工作台没有业务网络请求或异步业务提交。Disabled 取步骤组件首步“上一步”为样本；Hover/Focus 通过浏览器实际点击与键盘访问，未声明逐像素或帧率审计。

未发现被测页面整体横向溢出；源码区内部超长行单独记录，不能混为页面溢出。浏览器无 pageerror。候选规则不计为已实施优化。

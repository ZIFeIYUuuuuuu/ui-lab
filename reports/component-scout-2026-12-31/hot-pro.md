# 热门开源库与官网付费示例

[打开独立筛选页](http://127.0.0.1:5896/components/index.html?collection=pro) · [本轮全部收录](http://127.0.0.1:5896/components/index.html?collection=scout)

按 GitHub 项目、产品官网、可公开操作的付费演示三步核对。星标取自 GitHub 公开仓库接口的 `stargazers_count`，采集于 2026-12-31 UTC。数值会变化，只用于判断受关注程度。主库、另一个产品库、商业模板分别归属，避免给较小的产品套用大库的星标。每个入选项都要同时满足以下条件。

- 官网能指认收费部分，且能在普通浏览器里触发、观察、反向操作关键状态。
- 和本地库按主要交互比对。换品牌、颜色、文案或同类内容不足以单列，互补的子交互合在一起。
- 开源引擎按实际使用的包记录，收费部分只观察公开 UI，独立编写。来源和未覆盖范围放在每项详情内。
- 只把实际通过四个浏览器场景的项目列在筛选页。运行 `node reports/component-scout-2026-12-31/pro-collection.mjs`，可复查 1280、390、320 三档下的精确集合、来源筛选、搜索、刷新、详情证据和返回。组件验收见[分批记录](./README.md)。

## 入选依据

| 公开仓库 | Stars 快照 | 官网依据 | 本库原来缺少的交互 |
| --- | ---: | --- | --- |
| [xyflow/xyflow](https://github.com/xyflow/xyflow) | 39,563 | [React Flow Pro 示例列表](https://reactflow.dev/examples/pro-examples) | 拖入与移出分组、可编辑连线控制点、避开移动节点、可新增子节点的折叠树。已有光束图只表现路径动画。 |
| [fullcalendar/fullcalendar](https://github.com/fullcalendar/fullcalendar) | 20,865 | [Premium 说明](https://fullcalendar.io/docs/premium)和[资源时间轴](https://fullcalendar.io/demos#timeline) | 房间和时间同时变化、叠放冲突条、拉伸预订、折叠资源。已有日程拖选不涉及资源调度。 |
| [ueberdosis/tiptap](https://github.com/ueberdosis/tiptap) | 39,432 | [段落工具](https://tiptap.dev/docs/ui-components/components/drag-context-menu)和[斜杠菜单](https://tiptap.dev/docs/ui-components/components/slash-dropdown-menu)均标有 Paid | 两种入口合并进同一份文档，可拖放、改变块类型、撤销并输入命令。未采用卡在连接界面的协作模板。 |
| [nolimits4web/swiper](https://github.com/nolimits4web/swiper) | 41,954 | [官方付费效果列表](https://swiperjs.com/premium-guide)和[公开 Playground](https://studio.swiperjs.com/play/material-slider) | 单项对照 Material 变宽、Shutters 切片和 Expo 透视。原库的 Swiper 立体卡堆为另一种手势反馈。 |
| [chakra-ui/chakra-ui](https://github.com/chakra-ui/chakra-ui) | 40,841 | [区块 01](https://pro.chakra-ui.com/explore/application/application-all/property-panel-01)、[区块 02](https://pro.chakra-ui.com/explore/application/application-all/property-panel-02) 的 Get the code 均指向[收费页](https://pro.chakra-ui.com/pricing) | 联动主题、标题排版和实时预览。既有拾色器只处理单个色值。 |
| [ag-grid/ag-grid](https://github.com/ag-grid/ag-grid) | 15,730 | [区域图表](https://www.ag-grid.com/javascript-data-grid/integrated-charts-range-chart/)明确标为 Enterprise，[官方在线演示](https://www.ag-grid.com/example/)可直接操作 | 在真实选区上创建可移动、可缩放的浮动图表，区别于已有虚拟过滤表。开源社区版与 Enterprise 功能分别授权。 |
| [heroui-inc/heroui](https://github.com/heroui-inc/heroui) | 31,509 | [HeroUI Pro 授权](https://heroui.com/pricing)与[付费组件目录](https://heroui.pro/docs/react/components) | 可旋转的航线地球和可浏览、检索、调肤色的表情选择器。已有点阵地图和少量回应按钮不具备这些功能。文件树、看板、全息卡与基线重叠，未重复收录。 |
| [primefaces/primevue](https://github.com/primefaces/primevue) | 14,444 | 选用 [PrimeBlocks 商品快览](https://primeblocks.dev/ecommerce/productquickview) 的 Vue 预览，[PrimeUI 订购页](https://primeui.store/primeui)将区块和源码列在商业版。星标只对应 PrimeVue。 | 规格选择与图片联动，结合本地购物袋。历史上的简单商品卡已由此前精简提交移除。 |

## 候选与去重记录

| 项目 | Stars 快照 | 观察和去重判断 |
| --- | ---: | --- |
| [Bootstrap](https://github.com/twbs/bootstrap) | 175,701 | [旧主题商店](https://themes.getbootstrap.com/)已关闭，不把历史商品当作当前可操作的示例。 |
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) | 99,404 | [Radiant 介绍页](https://tailwindcss.com/blog/2024-09-12-radiant-a-beautiful-new-marketing-site-template)有可用预览，评价轮播与已有交互重合。Compass 的链接跳转到登录页。 |
| [Motion](https://github.com/motiondivision/motion) | 37,993 | [按住确认](https://motion.dev/examples/react-hold-to-confirm)公开部分说明 Motion+ 订购与账户要求，未获取可操作版本。 |
| [Excalidraw](https://github.com/excalidraw/excalidraw) | 138,403 | [Plus 演示文稿说明](https://plus.excalidraw.com/use-cases/presentations)只说明产品能力，尚未验证公开可操作的付费演示。 |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | 132,148 | [示例](https://ui.shadcn.com/examples)可公开查看。第三方同名付费区块不自动视为官方产品。 |
| [Ant Design](https://github.com/ant-design/ant-design) | 100,860 | [Ant Design Pro](https://github.com/ant-design/ant-design-pro)是可获取的开源项目，名字中的 Pro 不能证明收费。 |
| [Material UI](https://github.com/mui/material-ui) / [MUI X](https://github.com/mui/mui-x) | 99,622 / 5,898 | [主从详情行](https://mui.com/x/react-data-grid/master-detail/)属于 MUI X，须对照[独立授权](https://mui.com/x/introduction/licensing/)，仅使用后者星标。 |
| [daisyUI](https://github.com/saadeghi/daisyui) | 43,315 | [Nexus 模板](https://daisyui.com/store/244268/)包含公开预览。向导、表格筛选与现有组件重叠。文件页点击 Grid、输入文件名和 Show file 后，列表未见实质变化；上传弹窗可打开，单独的选择文件行为已覆盖。 |
| [TanStack Table](https://github.com/TanStack/table) | 28,928 | 现有库已有同引擎排序和虚拟表格，未重复收录。 |
| [Headless UI](https://github.com/tailwindlabs/headlessui) | 28,879 | [Tailwind Plus](https://tailwindcss.com/plus/ui-blocks)有账号限制，普通弹层和切换器已覆盖。 |

X 帖子另行核对。已检查的作者页面包含原帖链接，暂时无法从公开页面确认互动量，不据此标注热门。

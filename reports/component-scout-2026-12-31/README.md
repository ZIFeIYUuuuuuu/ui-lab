# UI Lab · 组件搜寻与复刻

[热门库付费交互](http://127.0.0.1:5896/components/index.html?collection=pro) · [GitHub 星标、官网付费证明与去重记录](./hot-pro.md)

[本轮新收录](http://127.0.0.1:5896/components/index.html?collection=scout) · [仅看新复刻](http://127.0.0.1:5896/components/index.html?collection=scout&lib=replicated)。在展厅点击“本轮新收录”也可进入，只筛这次工作，不改变原有精选和旗舰集合。`node reports/component-scout-2026-12-31/collection.mjs` 在 1280px 和 390px 下核验完整成员、筛选、刷新和返回。

基线为 `4a71b2f3`（491 项）。本分支仅收录能在普通浏览器实际操作的组件。用公开 npm 包的作品标注包名、锁定版本并注明自写层；网页研究在浏览器里操作原型后独立实现，不把站点打包代码当开源代码。每项的来源链接、差异和文件清单见各自的 `component.json`。

## 复查

1. 仓库根目录执行 `pnpm install --frozen-lockfile`、`pnpm sync:components --check`、`pnpm validate:components`。
2. 启动 `pnpm dev --port 5896 --strictPort`。访问 [组件展厅](http://127.0.0.1:5896/components/) 或 [旗舰复刻](http://127.0.0.1:5896/components/flagship.html)，按名称搜索。
3. 在根目录运行下面各批的命令。可用 `UI_LAB_BASE` 指向其他本机端口。脚本用 Playwright 和已安装的 Chrome，不拦截请求，不替换 API、图像或交互结果。测试截图在本目录的 `captures/`，不纳入版本库。

通用检查：420×300 真实卡片参数 `?preview=card`、800×520 放大参数 `?embed=1`、320×568 窄屏并开启减少动态效果、1280×820 展厅按来源和 ID 检索、检查实际 iframe、放大操作并关闭。验证根元素边界、页面滚动溢出、图像解码、外部请求、请求失败、HTTP 错误、控制台错误及运行异常。不是实体手机、手写笔或跨浏览器测试。

## 01 · 编辑工具

`node reports/component-scout-2026-12-31/editors.mjs`，五项共 20 个场景。

| 组件 | 来源与入选原因 | 实际检查 |
| --- | --- | --- |
| [多点配色色轮](../../components/input/npm-iro-palette/) | iro.js · 不同于单色矩形拾色器，同时调整三个色标 | 切换色标、键盘改色、拖动色轮，另两色保持不变 |
| [时间拨尺](../../components/slider/npm-scrubtime/) | scrubtime · 粗调全天和精调分时结合 | 拖动小时、手输、回车提交、昼夜反馈、跳至末端 |
| [缓动曲线编辑器](../../components/slider/npm-bezier-curve/) | React Bezier Curve Editor · 真实可修改的运动参数 | 拖控制点、负坐标、键盘微调、回放、复位 |
| [压感画笔](../../components/input/npm-pressure-ink/) | perfect-freehand · 笔迹轮廓由实际采样点生成 | 换色、笔宽、绘制、触控点按、撤销、重做、清空后恢复 |
| [图片变换框](../../components/gesture-physics/npm-moveable-photo/) | Moveable · 直接在画布中进行组合变换 | 移动、角点缩放、旋转、复位、键盘平移与 Home 复位 |

许可说明：四个包原附的许可证保存在对应目录。react-bezier-curve-editor 2.1.0 的发布清单声明 ISC，发布包未附独立 LICENSE；本地按版本依赖，不复制代码，未用其他版本的许可证替代。iro.js 为 MPL-2.0，直接使用未修改的包。时间拨尺的照片着色仅演示时间反馈，画笔的初始曲线是随工具参数计算的笔刷预览，不会被存入用户笔迹。

## 02 · Rauno Craft

`node reports/component-scout-2026-12-31/rauno.mjs`，7 项 × 4 个入口全部通过。浏览器对 [Rauno Craft](https://rauno.me/craft) 的公开原型做了 1280×900 鼠标与键盘操作，记录 DOM 几何、样式和时间采样。下表的时序均为本次浏览器观测的近似值，不是上游的库参数。自行编写的插值、窄屏排版、键盘替代及减少动态效果属于本地选择。

| 参考 | 观察与差异 | 本地验证 |
| --- | --- | --- |
| [Exclusion Tabs](https://rauno.me/craft/exclusion-tabs) | 32px 高、白色 exclusion 层；从第一项切换到最后一项，约 430ms 越过终点约 4px，约 700ms 回稳。用弹簧近似 | 快速往返、方向键和最终对齐 |
| [Flashlight Tabs](https://rauno.me/craft/flashlight-tabs) | 48px 外框，36px 亮区。约 128ms 时后光与选区相差约 42px，光层 blur 7px。分别拟合响应 | 快速往返及焦点交还 |
| [Graph Slider](https://rauno.me/craft/graph-slider) | 366×217，沿路径长度取点而非只改横坐标。示意折线重绘，使用 SVG 几何 API | 点与时间对齐、触控、首尾、方向键 |
| [Precision Slider](https://rauno.me/craft/precision-slider) | 按下后约 240ms 略过冲，约 430ms 稳定；音量轨 130×5 扩至 260×42。移远约 72px 再横移时增益下降，系数为估算 | 按住放大、离轴减速、收回、键盘调值，不操作系统音量 |
| [Vanish Input](https://rauno.me/craft/vanish-input) | 输入英文回车后约 0–470ms 从右向左解体，约 1.2s 粒子消散，约 1.8s 占位符已恢复。采用字形采样而非截图 | 中文文字、连续回车、画布像素、清空和再次输入；未测实体输入法 |
| [Copy & Paste](https://rauno.me/craft/copy-paste) | 319×420 的图收为约 42×58 跟手缩略图，再展开至右栏。改用本地摄影素材，不读写系统剪贴板 | 缩略比例、跟手距离、落点和取消 |
| [Adaptive Precision](https://rauno.me/craft/adaptive-precision) | 圆点转边线，15 分钟吸附。拖 1:45–3:00 时蓝块约 75px 高，松手约 130ms 内消失。只回调范围，不写日历 | 正反方向拖选、释放、键盘选择 |

去重：暂不收录同来源的环形菜单、分数刻度尺和滚轮输入，现有库已经包含相近机制。

## 03 · UICapsule / 工具与手作

[上游版本 00caacdd](https://github.com/kyh/uicapsule/tree/00caacdd50921fd4a9310320c2ba20a903302c16/references)，MIT。复查：`node reports/component-scout-2026-12-31/capsule-craft.mjs`（10 项共 40 个场景）。`node reports/component-scout-2026-12-31/check-capsule.mjs /path/to/uicapsule` 从 Git 对象读取原文，与本仓组件按字节比对；首批 73 份文件、10 份许可证通过。仅映射已本地化的 Google Fonts URL，字体带各自 OFL，预览按实际尺寸适配。不使用上游占位兑换码，刮卡只复用 ScratchPanel 和 foil-engine，另写海岸照片预览。

| 作品 | 操作与判据 |
| --- | --- |
| 布面书封烫金、立体城市翻页书 | 轻触改变箔面覆盖率、长按；WebGL 场景就绪后翻页再返回，核对页序。 |
| 可旋转制图尺、十字绣画布 | 移尺、画出 4.0 cm 笔迹、检查 SVG 长度并擦除；选线、取消、点击花纹。减少动态效果时原版自动展示三条参考线，故按新笔迹名称而非总数验证。 |
| 光谱时间转盘、像素潮汐时间轴 | 拨盘改变时间并开合计划菜单；跳至下一潮位和键盘调时。潮汐是交互示意，不用作预报。 |
| 胶片预览进度条、云台控制键盘 | 暂停、拖进度、观察预览、松手复播；操纵组件内镜头、拍下取景图并复位。无摄像头权限请求。 |
| 活页日程本、刮银涂层卡 | 切换四月和三月并核验页签；多行擦拭使照片显露、重置及键盘揭开。无需真实日历或发券服务。 |

已修正小尺寸时活页本被裁切、绣线图例遮挡和横屏云台过小的问题。图形组件使用真实浏览器渲染；尚未测实体触笔、移动 GPU 或长时间多窗口性能。

## 04 · UICapsule / 手势与选择

`node reports/component-scout-2026-12-31/capsule-gestures.mjs`，10 项共 40 个场景通过。两批 UICapsule 累计 20 份许可、114 份上游文件通过原文比对。所有动作限制在组件内；画中画不建立通话，截屏不捕获设备屏幕，消息菜单不连接收件箱，玻璃搜索只过滤本地选项。

| 作品 | 实测路径 |
| --- | --- |
| 长按图标整理、画中画甩动吸附 | 按住图标，跨两格排序、移除、退出；按住小窗跨角、甩入侧边、恢复。 |
| 边缘返回预览、截屏缩略转场 | 短拖取消、长拖返回、重进详情；检查截图从大图缩至角落后甩出。 |
| 消息长按浮起菜单、立体小组件堆栈 | 长按并选择菜单项；切换页点和纵向拖动。 |
| 玻璃搜索框、黏连占比图 | 输入查询词并断言匹配与不匹配项，再清除；点选不同液团、检查单选高亮并拖动。 |
| 手绘动效图标组、拨轮工具菜单 | 连续点按切换和键盘还原；开合分区并选择其中的工具。 |

修正了上游画中画在缩放预览中不跟手的问题。相同水平拖动在 320、420、800px 宽度下分别是 169、216、308px，初测小窗只走了 93、151、308px。在预览入口用 MotionConfig 逆变换舞台比例后，实测分别为 169、216、308px；回归断言同时检查两个方向的偏差。没有修改上游组件。另为图标组、拨轮和液团图适配短视口。

## 05 · Emil / 动作拆解

参考 [animations.dev 的公开演示](https://animations.dev/gallery)，未使用会员课代码。1280×900 下实测，`node reports/component-scout-2026-12-31/emil.mjs` 通过 12 个场景。

- Trash interaction：2×2、100px 缩略图与 16px 间距。勾选两张后点 Trash，约 0.3 秒仍在集束，约 0.6 秒进入筒内。再确认后三张图约 170ms 内沉下，随后清空。用独立分层的筒沿和 CSS 渐变实现遮挡，替换为四张本地实景照片。把 Report 换成全选，允许 Esc 取消、确认后恢复；不删除磁盘文件。
- Text morphing：观察 Compile / Code 切换，C、o、e 的位置连续移动，新增与离开字符重叠淡入淡出。按字素及出现序号保留节点，检查可编辑、重复字母、组合 emoji 和暂停。与库里的字形模糊融化效果机制不同。
- Coin Flip：56px 直径、正反面各偏出 3px，CSS 绕 Y 轴匀速循环 2 秒。本地补了暂停/恢复和减少动态效果下的翻面。演示币只是可替换的装饰，不涉及交易。

暂不重复收录相似的长按确认、动态岛和批注弹层。Motion+ 部分示例要求注册，未登录、未获取其实现。

## 06 · Liquid Glass UI

[上游 64e81488](https://github.com/bilalgursen/liquid-glass/tree/64e81488d06060c6e5d3a4625a25d8fcf31afc0b/src/components/liquid-glass)，MIT。共用原版 `components/_shared/liquid-glass/`，导出单个组件时请同时带上该目录。锁定上游所用的 UI SDK 0.1.0-beta.13。运行 `node reports/component-scout-2026-12-31/check-glass.mjs /path/to/liquid-glass` 核对 9 个主文件、5 个上游演示及 12 份共享文件（含许可）。仅改相对导入。另外为滑动确认、本地表单、收藏通知、摄影轮播制作了能真正改变页面状态的演示，未接入第三方服务。

`node reports/component-scout-2026-12-31/liquid-glass.mjs`，九项 36 个场景通过。验证标签鼠标和键盘切换、日期快捷选择与分钟步进、城市搜索与选取、勾选和排序状态、手风琴开合、短拖回弹与越阈值改变海浪照片色彩、表单必填和格式错误、收藏撤销、轮播分页与拖动。

窄屏修正包括：为标签栏释放最小宽度、为城市列表传递本层可用高度、限制菜单内部卷动区、让日期滚筒按舞台比例缩放。快速打开再立即关闭时观察到原版 `glass-hold` 可能在空透明层上继续运行 60 秒；预览层将退出保留上限缩至 1.1 秒，并断言快速关闭后菜单实际卸载。

## 07 · Codrops / 摄影与滚动转场

`node reports/component-scout-2026-12-31/codrops.mjs`，3 项 12 个场景通过，逐张解码了 61 个 CSS 图像资源。原仓三组均为 MIT，来源与图片致谢在各组件的 ASSETS.md。只保留作品区域，移除站外导航、广告、分析脚本和 Adobe 字体请求；依据仓库依赖使用 GSAP，旧 CommonJS 图片预加载改为 ESM，独立页面滚动改为容器内滚动。保留源 CSS 与过渡编排，增加舞台样式及键盘入口。

- [TooltipTransition](https://github.com/codrops/TooltipTransition)：悬停小图、点击移动到主画廊、选图、进入全屏、左右键切图、退出并回到原文。缩略图切换是本地补充。
- [ImageToContent](https://github.com/codrops/ImageToContent)：滚轮翻阅、打开第二张封面，确认图节点实际换位、标题匹配、返回保留滚动位置并再次打开。升级 Lenis 初始化和帧时间参数。
- [3DStackMotion](https://github.com/codrops/3DStackMotion)：三组原版卡堆分别用自己的透视与错位编排。为避免原长页面移植后两段全黑，重排了触发区间，在 420 和 800px 宽度下各采 15 个滚动位置检查。验证滚轮和三个定位按钮，减少动态效果时改为静态叠放。

## 08 · UICapsule / 材质与操控

`node reports/component-scout-2026-12-31/capsule-materials.mjs`，13 项共 52 个场景通过。三批 UICapsule 累计 33 项、196 个上游文件和 33 份许可证核对一致。日文调谐器按原文字符集加载 Zen Maru Gothic，双语标签额外保留天城文字形，字体及 OFL 在各自的 assets 目录。

- 剪纸猫咪字标：点击后爪痕路径增加并可用键盘切换。线织阶梯地形：抬升、还原和拖转后对比画布。弹性盆栽：拉拽开始与结束核对实际抓取状态。
- 舞台灯光控制台：熄灯、第二页切换色片、通道 01 调值、回到亮度页。发光温度旋钮：纵拖往返。玻璃按钮：按压至水波结束的状态变化，不连接服务。
- 半调网点书、版画翻牌、跟手卷纸：开合、旋转、翻牌、暂停后恢复移动。弧形调谐器：频道跳转与端点。字符余烬：进度双向切换，不使用实时金融服务。
- 水彩咖啡标签：选择产地并用方向键换档，检查印地文排印。火星着陆点海报：下一站按钮驱动选中地点变化，只是概念海报，不接入购票。

阶段性检查：60 项收录、240 个独立交互场景；桌面和移动展厅成员、筛选与返回另行验收。构建成功，有大分块提示，构建产物不代替组件预览检查。

## 09 · Analog UI / 仪表与旋钮

[TechSquidTV/Analog-UI](https://github.com/TechSquidTV/Analog-UI/tree/fa43e94200342ad3d9108479a5f545bd6433f6ad/packages/analog-ui/src)，MIT。按实际引用引入 32 份共享资源（含源文件、纹理、许可），本地编写六个联动示例。单独提取时应保留 `components/_shared/analog-ui`。运行 `node reports/component-scout-2026-12-31/check-analog.mjs /path/to/Analog-UI` 检查共享文件；仅限制 Tailwind 扫描范围并修正 WheelSelect 的键盘/滚轮步进。

`node reports/component-scout-2026-12-31/analog.mjs`：6 项 24 个场景通过。指针表随真实旋钮改变；七档焦距选择器验证首末档与中间档；计时器实际等待、暂停、复位、重新计时直至 0；推子先分开再联动；三路摇臂开关组合 RGB；世界时钟以浏览器时区规则换算日期。读数和指示灯仅反映用户设置，不操作设备音量或灯具。

快速在城市滚轮上执行下、上时，原版可能跳到首尔而不是回到东京。原因是按弹簧途中的显示索引而不是已提交目标步进。现已用目标索引，并回归连续同向、反向和 Home 操作。

知识库验证环境：原基线忽略 `reports/evidence`、`reports/phase-2-evidence`、`reports/remaining-evidence` 的媒体。新工作树首次执行 `pnpm validate` 缺少推荐示例截图；确认原项目的校验脚本、知识单元和清单无差异后，仅复制并逐字节核对原工作树现有的 319 份 PNG/WebM，未将忽略文件加入提交。复查通过（156 个单元、469 个实例）。其他全新检出仍需本地配套证据。

## 10 · useLayouts

[上游 a3a4e46d](https://github.com/iurvish/uselayouts/tree/a3a4e46d03f21ce268ad0d508306c0acd5585dd4/registry/default/example)，MIT。十项共 40 个场景通过：`node reports/component-scout-2026-12-31/layouts.mjs`。保留上游组件，统一了 Motion 与类名工具导入，19 张摄影图按上游 Unsplash ID 本地化，使用共享舞台样式 `components/_shared/layout-stage.css`。适配点也写在各自清单。

- 书架检查抽书、开封、翻页和归架。上游 Esc 仅合封面，现复用原有 shelve 动作并在外层对话框关闭之前处理。任务卡验证四项全选后变为完成、再取消一项回到进行中，底层进度值是 3/4 而非 75。文件夹验证拆信和收回，使用本地编辑说明替代署名文案。
- 图像索引补充初始可视项和键盘焦点；相片卡堆验证前后翻和收回；竖列标签验证图片和标题同步切换。人像轮播的父容器原先把按钮上的 pointerup 和 click 捕获到拖动层，现排除交互元素并按实际缩放比折算位移；复测了点击与横拖。关注仅为页面本地交互状态。
- 工具坞验证悬浮标签与当前选中项；方向摇杆补触屏和方向键；工具条补可访问名称、隐藏面板焦点隔离、选择回调和工具选中状态，不会执行名称所指的外部行为。

## 11 · Jakub Krehel / 使用中的微交互

`node reports/component-scout-2026-12-31/jakub.mjs` 验收 5 项 20 个场景。先在作者公开演示操作，以 1220×920 视口记录起点、中间帧和终点，再独立实现。图标与文字为独立选择，未复制页面打包代码。

- [共享布局](https://jakub.kr/work/shared-layout-animations)：测得 64px 节点，设计页中心距 161px；工程页交换顺序、缩至 113px；产品页三角形纵向相差 136px。测了快速换组和回到原位。连接线端点和圆点一起插值。
- [手势](https://jakub.kr/work/motion-gestures)：320×76px 行，侧滑 92–96px 释放停在 116px，32px 短拖恢复；40px 动作按钮间隔 12px。本地支持键盘展开、标记、移除和恢复，未连接邮箱。
- [抖色](https://jakub.kr/work/shader-playground)：观察形状列表、抖色矩阵选项与 6 个连续参数；实测 Warp 切换 Ripple、1px 到 4.3px 的颗粒变化。本地使用 Paper Shaders 0.0.84，附 Apache-2.0 和 NOTICE；锁定动画速度为零再比较画布截图，切换形状和增大像素均改变实际输出。未覆盖系统剪贴板。
- [界面细节](https://jakub.kr/writing/details-that-make-interfaces-feel-better)：实测圆角三个值从 20/12/8 调外圈至 30/22/8，改内圈到 37/29/8，改间距到 41/29/12。Home、End 实测边界 4/2/2 和 64/40/24。标题排版对照通过实际文本行框判断两列不同，并测试自定义文字及参考线。

## 12 · React Flow Pro / 可编辑节点图

[xyflow/xyflow](https://github.com/xyflow/xyflow) 的开源核心与 [Pro 示例授权](https://reactflow.dev/examples/pro-examples) 分开记录。四个来源页都明确显示 Pro；检查时 Helper Lines、Node Collisions 不具备相同证据，未算作付费示例。逐一操作公开页面、记录几何与反馈后独立实现。分组、绕障和折叠树使用本项目已安装的 @xyflow/react 13.0.3，分别附 MIT 文件。四项共用 `components/_shared/diagram.css`。

- [动态分组](https://reactflow.dev/examples/grouping/dynamic-grouping) 的 1066×600 示例中，拖入 540px 方框后，再横拖父层 113px，两个子项同移 113px。复刻测了加入、父层跟随、移出、复位，以及 Enter 后 Shift 加方向键进出。复位最初会有一帧隐藏节点，已显式传入节点宽高并验证可见性。
- [连线编辑](https://reactflow.dev/examples/edges/editable-edge) 选中贝塞尔线后出现一个空心中点，拖出约 33×32px 后产生一个实点和两个空心中点。独立 SVG 版支持四种插值、拖端点、键盘微调和删除，未做空格手绘新线。
- [自动绕障](https://reactflow.dev/examples/edges/edge-routing) 实测将第 4 个节点移动约 133px、上移 128px，连线重新选择路径。使用本地正交寻路和圆弧转角，在节点临近时允许沿相邻边滑动。逐 2 个 SVG 长度单位采样检查七条连线在移动前后未穿卡片，复位后路径还原。
- [折叠树](https://reactflow.dev/examples/layout/expand-collapse) 展开与新增后可见数从 6 增至 7、8。测了折叠、重开并保留新增节点、视口适配、复位。

运行 `node reports/component-scout-2026-12-31/xyflow.mjs`，4 项共 16 个场景通过。

## 13 · FullCalendar Premium / 横向资源调度

[官网 Demos 的 Resource timeline](https://fullcalendar.io/demos#timeline) 标着 Premium，[官方插件说明](https://fullcalendar.io/docs/premium)单独列明付费功能。已有日程组件只在时间轴拖选、换时区或翻日程本。本项以资源和时间两个维度同时调度为核心。独立实现，无 FullCalendar 运行依赖。

在 1420×920 浏览器中，横拖 109px、下移一行，预订从 (788, 391) 吸附到 (894, 428)，横向 106px 相当于两小时。拖右缘约 51px，条宽从 158px 变为 211px。观察到 26px 高、4px 圆角、#6750a4 紫色、37px 普通行，拖动期间有原位参考和落点预览。折叠 460 Bryant 时隐藏楼内房间，展开后回到修改过的位置。

本地保留按半小时吸附、跨房间拖拽、改时长、重叠分层、楼栋折叠、切换日期和日周两档。窄屏保留房间名，时段区域独立滚动。新增与编辑弹窗、键盘微调是本地补充，演示事件仅存在当前页面，无后台同步。没有月视图、嵌套分区或多日连续事件。

`node reports/component-scout-2026-12-31/resources.mjs` 4/4 通过，覆盖拖动期间的原位与预览、释放位置、分层、指针拉伸、键盘改期、改名、收起再展开、换日返回、视图切换、新增后立即重开、触控点按、删除与 Esc 放弃编辑。修复了旧对话框的异步关闭事件偶尔误关新对话框的问题。

## 14 · Tiptap UI / 段落手柄与斜杠菜单

官网的[段落工具](https://tiptap.dev/docs/ui-components/components/drag-context-menu)与[斜杠菜单](https://tiptap.dev/docs/ui-components/components/slash-dropdown-menu)都标注为 Paid。两种入口合并为一个编辑器，使用项目现有的 @tiptap/react、@tiptap/pm 和 @tiptap/starter-kit 3.35.1，三份包内 MIT 文本一致并已比对。本地菜单、颜色、拖入位置和键盘交互独立实现。

在官网公开的 758px 宽预览里，正文栏 576px，左侧手柄 48×32px。检查了拖动时的半透明副本、横线和松开后段落在标题前的实际顺序。观察到 254px 一级菜单和 240px 子菜单、紫色选区和 32px 高选项。测试了标题转换、复制再删除、点加号插入斜杠、输入 /hea 后剩三个标题，向下再回车生成 H2，Esc 保留斜杠。

`node reports/component-scout-2026-12-31/tiptap.mjs` 4/4 通过。除上述路径外，本地还测了键盘换序、撤销转换、段落改色、引用块和文末菜单。快速输入曾因编辑焦点延迟落入标题，已改为先同步聚焦再派发插入事务，并断言原标题未变。在 560×440 复测文末菜单，主菜单和次级菜单底边分别是 424 和 429px，均在可见区。只移动顶层段落，未接入 AI、协作、图片和锚点服务，验收未操作系统剪贴板。

## 15 · Swiper Studio / 摄影轮播效果对照

[官方付费效果说明](https://swiperjs.com/premium-guide)列有 Material You、Shutters、Expo。UI Initiative 的直接预览在本机只显示提示，改从 Swiper Studio 的公开 Playground 验证。首屏图片显示早于交互初始化，等待实际出现可拖动状态后记录按下、拖动约 12%、26%、43%、61%、释放和逆向拖回。复刻合为一项，不导入付费模块。以下几何来自 1198×906 的预览区。

- [Material](https://studio.swiperjs.com/play/material-slider) 首幅宽 575、后两幅约 358 和 185px。拖动约 296px 后实测 288、474、272px，原图与下一图题注透明度都约 0.063。本地按连续进度改变裁切宽度、间距与内部照片缩放。
- [Shutters](https://studio.swiperjs.com/play/shutters-slider) 显示五个 239.6px 的切片。移至约四分之一时，切片位置与底图位移有方向相反的局部差值。使用同一张照片的五个裁切区域重现。
- [Expo](https://studio.swiperjs.com/play/expo-slider) 中央画面 788×662px，侧面画幅为灰度且有透视倾角。拖动后近邻恢复色彩，主标题在约半程前淡出。倾角、投影距离和释放曲线按轨迹估计，未读取实现。

本地添加同图换效果、循环、前后按钮、点击选图、方向键和减弱动画模式。5 张实拍 JPEG 及来源清单位于组件 assets 目录，使用独立文字与控制栏。执行 `node reports/component-scout-2026-12-31/swiper.mjs` 4/4 通过，检查实际宽度、切片差异、灰度、透明度、图片解码、切换保持、连续翻页、逆向拖动与触屏点按。

## 16 · Chakra UI Pro / 刊物主题与排版

[属性面板 01](https://pro.chakra-ui.com/explore/application/application-all/property-panel-01)和[属性面板 02](https://pro.chakra-ui.com/explore/application/application-all/property-panel-02)中 Get the code 均通往[订购页](https://pro.chakra-ui.com/pricing)。在 900×890 预览中，主题选择框 324×36px、菜单选项 316×28px、单色控件 156×36px。独立实现各项联动，没有引入 Chakra UI 或取用付费源文件。

- 逐项切换 Pale、Soft、Bold、Vivid，检查实际字体、文字颜色、链接和按钮色。Vivid 下把页面底色由 #F8F9FA 拖至 #326EA9，内容区底色跟随；将宽度从 600 增至 601 后收合再展开。切回 Pale 时保留页面底色和宽度，内容区底色恢复到预设值。
- 标题面板中按方向键，字号从 32 变 33，行高从 1.5 变 2，字距从 0 变 −0.05。合并为一个工具，补充本地刊物样张和重置、展开正文。颜色控件使用项目既有 react-colorful，另附 MIT 文件。字体为 Inter、Montserrat、Poppins 的本地 Latin 子集，三份 OFL 按原文保留，照片及字体的来源在 assets 内。
- `node reports/component-scout-2026-12-31/chakra.mjs` 4/4 通过。测试真实字体加载、预设联动、拖动色板、键盘、手填颜色、折叠、样张边界与渲染值、复位及阅读操作。未调用系统屏幕取色。

## 17 · AG Grid Enterprise / 选区图表

[区域图表说明](https://www.ag-grid.com/javascript-data-grid/integrated-charts-range-chart/)明确标注 Enterprise。在[官方示例](https://www.ag-grid.com/example/)中用鼠标框选区域，通过右键菜单 Chart Range → Column → Grouped 生成图表。在 1536×960 浏览器里，实测图窗 850×470px；拖动标题栏后窗口移动，拖动右下角后变成约 754×386px，Esc 关闭图窗。选区底色为透明度 0.1 的蓝色，分类列另用绿色。

本地只框选数值指标，分类使用对应仓库；使用项目已有的 Recharts 3.11.3 和 react-rnd 10.5.3，附两份 MIT 文件，无 AG Grid 运行依赖。收录时默认打开 4 行 × 2 列的分组柱形图，关闭后可拖选、右键或从工具栏重新打开。支持分组、堆叠、折线、图例控制、最大化与还原。窄屏把多层悬停菜单换成分步选择，未复刻完整数据透视及图表格式工具。

`repositories.json` 记录 GitHub 公开仓库 API 的 UTC 日期、字段映射和 16 个项目。Stars 取 stargazers_count，Forks 取 forks_count，Watchers 取 subscribers_count。48 个值已与采集文件逐一比对。不是实时排行。

执行 `node reports/component-scout-2026-12-31/aggrid.mjs`，四场景通过。根据实际 SVG 柱形边界核验高度与各系列数据成比例，在更换选区后复核选中单元格、合计、系列与高度，另测图窗移动、拉伸、最大化、返回、切换折线、键盘扩选、Shift+F10、Esc 和触屏点按。

## 18 · HeroUI Pro / 航线地球与表情选择

[HeroUI Pro 官网](https://heroui.pro/docs/react/components)公开展示交互，[订购页](https://heroui.com/pricing)说明授权。选择两项本库未覆盖的动作，未复刻重复的全息卡、任务看板或文件树。执行 `node reports/component-scout-2026-12-31/heroui.mjs`，2 项 8 个场景。

- [航线图](https://heroui.pro/docs/react/demos/map-flight-paths?theme=light)。在官网 1178×418px 地图中记录拖动、DXB 悬停信息和缩放往返。放大前后 DXB 横坐标约 774、909px，缩回后复位。左上角面板 260×196px。独立实现采用 D3 Geo 3.1.2 的正射投影，使用本地 Natural Earth 和 OurAirports 公开数据。8 个机场、6 条示意连线，按球面大圆距离显示公里数，不使用原例座位和客座率，也不跟踪航班。点击航线定位中点是本地补充。
- `node reports/component-scout-2026-12-31/route-framing.mjs` 在九个视口逐条打开六条路线，54 个组合通过。逐侧检查 SVG 端点至机场中心的误差低于 1px，并核实端点实际命中正确的机场。修正了小视口下起点被面板遮住、相邻机场相互覆盖的问题。
- [表情选择器](https://heroui.pro/docs/react/demos/emoji-picker-inline?theme=light)。官网为 280×350px，6 列，每格 36px、横向中心距 42px。观察到 `rocket` 返回三个宇航员和火箭，点击类别跳至动物，肤色菜单含六项。独立实现包含 1,906 个基础表情，323 个基础项有五档单肤色变体。增加中英文检索、最近选择显示和当前页面的常用排序。用 Unicode 16.0 与 CLDR 实际数据生成的索引可通过 `emoji-data.mjs` 重建，不含多人混合肤色。字形取决于操作系统。
- 验收还比对机场大圆距离、反向缩放、键盘旋转复位、中文与英文结果、挥手的肤色变化、常用排序、零结果、首末行和 Esc。另行检查七个来源的 11 项付费交互筛选。

## 19 · PrimeBlocks / 商品快览

[Product Quickviews](https://primeblocks.dev/ecommerce/productquickview) 的框架切换中选了 Vue，另与默认预览对照。订购页面中的[PrimeUI 商业版](https://primeui.store/primeui)包含 PrimeBlocks。星标取 PrimeVue 仓库，未将 PrimeBlocks 本身当作开源实现。

1420×980 视口中，规格示例是 1136×599 的两栏弹窗，左侧 420px 宽照片，右侧有 3 个色样、5×3 尺码格，42 号不可选，43 号可选。相邻图集例子中点按第二条指示器后图片来源发生改变。将两类操作合在一个快览，使用独立本地摄影，另加纯本页的购物袋、收藏与键盘、触控操作。无商户和支付服务。

`node reports/component-scout-2026-12-31/prime.mjs` 四种场景通过。验收照片切换、尺码可用性、按款式保留选择、收藏、相同规格合并数量、减件与移除、小计、重新打开和 Esc。

截至这一批，独立分支共有 584 项，较最初的 491 项增加 93 项。另行开始的官方设计系统扩充，以此处的 584 项为原有集合。

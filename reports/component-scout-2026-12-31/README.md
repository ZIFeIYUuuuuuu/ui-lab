# UI Lab · 组件搜寻与复刻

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

# UI Lab · 官方设计系统扩充

[设计系统展厅](http://127.0.0.1:5896/components/index.html?collection=systems) · [此前 93 项](http://127.0.0.1:5896/components/index.html?collection=scout) · [付费交互研究](http://127.0.0.1:5896/components/index.html?collection=pro)

以本地提交 `3d92a4d794683b2247c1fc53497760f16d7f109f` 的 584 项为基线。新收录只统计注册表中带独立清单、可运行入口、来源和实现文件的设计系统组件。规范文章、仅有引文的条目、测试夹具和供预览使用的图片不单独计数。原版代码示例和依据规则独立编写的练习分开标注。

## 六个规范入口

| 指南 | 可运行练习 | 核验范围 |
| --- | --- | --- |
| [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/layout) | 安全区与边缘沉浸 | 旋转视窗、切换边界、翻图和恢复收藏。安全区域是示意尺寸。 |
| [Material 3](https://m3.material.io/foundations/layout/canonical-examples/overview) | 单栏与双栏详情 | 选择、置顶、进入紧凑界面、返回列表和恢复双栏。[窗口档位](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes)使用 390、720、960dp 示例，画布为缩小演示。 |
| [Fluent 2](https://fluent2.microsoft.design/layout) | 图标光学间距 | 2、6、10px 内留白与补偿间隙联动，测量文字起点。合计 12px 是练习选择。 |
| [Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview) | 信息行和组间距 | 验证行距、组距和折叠。当前 13 档间距中，64px 为第十档。 |
| [Atlassian](https://atlassian.design/foundations/spacing/) | 内边距与反向延展 | 从 space.100 基准切至 space.300，待图片铺满后验证两侧的 24px 差值。 |
| [Ant Design](https://ant.design/docs/spec/layout) | 24 栏栅格 | 拖动、逐栏键盘调整、替换栏距与还原。分隔线用 CSS Grid 独立实现。 |

运行 `node reports/design-systems-2027-01-01/foundations.mjs`。六项各在 420×300 卡片、800×520 放大、320×568 窄屏减弱动态效果及 1280×820 展厅下操作，24 个场景均通过。共用 `components/_shared/system-foundations.css`。

# P2-5.2.2 组件扩容与展厅验收

原有 6 个库从 19 条扩至 127 条独立 Registry 记录。采集器在库固定提交上验证实现文件与许可证，并对依赖单独审核。所有原有 ID 保留。

| 来源 | 记录 | 可读取源码 | 仅元数据 |
| --- | ---: | ---: | ---: |
| shadcn/ui | 40 | 24 | 16 |
| Radix UI | 25 | 25 | 0 |
| Base UI | 26 | 26 | 0 |
| Magic UI | 20 | 20 | 0 |
| Motion Primitives | 13 | 12 | 1 |
| Cult UI | 3 | 3 | 0 |
| 合计 | 127 | 110 | 17 |

固定提交、逐项许可理由及官方链接记录在 Registry 快照。以下命令列出相对上一版增加的全部 ID。

```sh
git diff dfe10b1 -- knowledge/component-libraries/registry.json | sed -n 's/^+      "id": "\([^"]*\/[^"]*\)",$/\1/p'
```

12 项主要分类为操作 15、卡片 4、浮层 15、导航 10、表单 26、数据展示 5、文字 15、背景特效 6、动效 7、布局 10、反馈 8、滚动与手势 6。既有细分类和查询参数继续支持。

本期复用了现有六库。第二批 React Bits、Aceternity UI、Mantine、HeroUI、Park UI 留在候选清单，尚未逐项审核和导入。底部 Sheet 已有真实 Registry 组件，检索验收相应改为验证其准确 ID。

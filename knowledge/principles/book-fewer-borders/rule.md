# 先试间距、背景差和阴影做分隔

面板每行都画一条边，长列表看去像网格，信息和辅助状态的分组仍不清楚。

## 迁移前先弄清它解决什么

先测试组间距离、相邻底色与轻阴影是否已能划分，再为需要明确界线的位置保留边。换成长文案或窄宽时复验，防止去边后分组也一起消失。

## 适用边界

输入边界、复杂表格可仍需明确线索。

## 在样例中找这条线索

在当前稿和历史版本间切换，观察分区如何保持可读。

- [`principle/book-fewer-borders/recommended`](examples/recommended/index.html)。在当前稿和历史版本间切换，观察分区如何保持可读。
- [`principle/book-fewer-borders/avoid`](examples/avoid/index.html)。大量边框与内容争夺视觉重量。
- [`principle/book-fewer-borders/comparison`](examples/comparison/index.html)。在当前稿和历史版本间切换，观察分区如何保持可读。 对照观察：大量边框与内容争夺视觉重量。

## 迁移后的复验

按组距离优先查边界，再比较边框一刀切带来的噪声。

## 相关规则与源码

[Card 间距与深度](#/knowledge/recipe/book-card-spacing-depth) · [Table 信息层级](#/knowledge/recipe/book-table-hierarchy) · [用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [优先强化已有控件与标记](#/knowledge/principle/book-enrich-defaults) · [用少量强调边表达重点](#/knowledge/principle/book-accent-border) · [以低干扰背景塑造区块](#/knowledge/principle/book-background-treatment) · [强调边与弱装饰](#/knowledge/pattern/book-accent) · [减少边框与信息分层](#/knowledge/pattern/book-quiet-separation)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 206 · local-book:refactoring-ui-book#page=222
- Adam Wathan & Steve Schoger · 减少边框 · 印刷页 209 · local-book:refactoring-ui-book#page=225

[原始记录与字段证据](references/sources.json)

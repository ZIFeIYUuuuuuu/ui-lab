# 以低干扰背景塑造区块

分区的背景花纹原本让内容更有层次，最后读者却先看到纹理，再看到该填的字段。

## 迁移前先弄清它解决什么

用低干扰的背景范围和对比塑造区块，从真实文字上叠看。边界能区分分组即可，背景装饰和主内容不需要同等重量。

## 适用边界

明暗不均或密集正文优先可读性。

## 打开对应实例

展开较长的印刷说明，在纹理背景上阅读完整段落。

- [`principle/book-background-treatment/recommended`](examples/recommended/index.html)。展开较长的印刷说明，在纹理背景上阅读完整段落。
- [`principle/book-background-treatment/avoid`](examples/avoid/index.html)。高对比纹理与说明文字竞争。
- [`principle/book-background-treatment/comparison`](examples/comparison/index.html)。展开较长的印刷说明，在纹理背景上阅读完整段落。 对照观察：高对比纹理与说明文字竞争。

## 把验收条件带回业务

对背景图案和文本同时降噪，体现在跨区环境。

## 相关规则与源码

[用双重线索表达状态](#/knowledge/principle/book-redundant-state) · [优先强化已有控件与标记](#/knowledge/principle/book-enrich-defaults) · [用少量强调边表达重点](#/knowledge/principle/book-accent-border) · [先试间距、背景差和阴影做分隔](#/knowledge/principle/book-fewer-borders) · [强调边与弱装饰](#/knowledge/pattern/book-accent) · [减少边框与信息分层](#/knowledge/pattern/book-quiet-separation) · [配色色阶与状态提示](#/knowledge/quality-rule/book-role-colors) · [导航当前态](#/knowledge/quality-rule/book-active-nav)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [Details](../../shared/quality-book/Details.jsx)

## 来源

- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 198 · local-book:refactoring-ui-book#page=214
- Adam Wathan & Steve Schoger · 装饰您的背景 · 印刷页 199 · local-book:refactoring-ui-book#page=215

[原始记录与字段证据](references/sources.json)

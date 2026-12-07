# 按上下文决定标签密度

一组数据每项都写着“编号”“印量”“日期”，到了窄行，全是标签，值反而难扫。

## 迁移前先弄清它解决什么

先判断位置和单位是否已经提供语境。稳定的表头可以替代逐项重复标签。内容会脱离原容器或结构容易重排时，应保留足够明确的字段名。

## 适用边界

表单字段的可访问标签和必要单位不可省略。

## 打开对应实例

输入新标签并按回车，核对哪些信息已由上下文说明。

- [`principle/book-labels/recommended`](examples/recommended/index.html)。输入新标签并按回车，核对哪些信息已由上下文说明。
- [`principle/book-labels/avoid`](examples/avoid/index.html)。给每个值附上冗余字段名。
- [`principle/book-labels/comparison`](examples/comparison/index.html)。输入新标签并按回车，核对哪些信息已由上下文说明。 对照观察：给每个值附上冗余字段名。

## 把验收条件带回业务

用真实列表数据判断哪些标签能省略、哪些上下文必须补回。

## 相关规则与源码

[Table 信息层级](#/knowledge/recipe/book-table-hierarchy) · [按内容类型对齐](#/knowledge/principle/book-readable-alignment) · [表格扫描与比较](#/knowledge/quality-rule/book-table-scan)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-labels/results.json)

## 来源

- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 41 · local-book:refactoring-ui-book#page=46
- Adam Wathan & Steve Schoger · 标签是最后的手段 · 印刷页 43 · local-book:refactoring-ui-book#page=49

[原始记录与字段证据](references/sources.json)

# 用真实功能暴露边缘情况

预约界面在静态设计稿看不出异常，直到连续提交两个相同时间，才发现无法告诉用户该改哪一项。

## 迁移前先弄清它解决什么

用真实表单流走一次冲突。错误信息紧挨需要修正的字段，保留其余输入，再验证改时间后的成功状态。通过真实步骤发现边角，不靠默认成功值推断。

## 适用边界

有安全、数据迁移或无障碍硬约束的工作需提前验证。

## 在样例中找这条线索

在文件字段选择或清空文稿，再登记真实文件，尝试空文件和重复登记。

- [`principle/book-build-iterate/recommended`](examples/recommended/index.html)。在文件字段选择或清空文稿，再登记真实文件，尝试空文件和重复登记。
- [`principle/book-build-iterate/avoid`](examples/avoid/index.html)。允许空文稿或重复文稿进入登记清单。
- [`principle/book-build-iterate/comparison`](examples/comparison/index.html)。在文件字段选择或清空文稿，再登记真实文件，尝试空文件和重复登记。 对照观察：允许空文稿或重复文稿进入登记清单。

## 迁移后的复验

用真实输入触发预约冲突后保持刚填写内容和修正路径。


## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [阶段浏览器记录](../../../reports/remaining-evidence/principle--book-build-iterate/results.json)

## 来源

- Adam Wathan & Steve Schoger · 不要设计太多 · 印刷页 13 · local-book:refactoring-ui-book#page=15
- Adam Wathan & Steve Schoger · 不要设计太多 · 印刷页 16 · local-book:refactoring-ui-book#page=18

[原始记录与字段证据](references/sources.json)

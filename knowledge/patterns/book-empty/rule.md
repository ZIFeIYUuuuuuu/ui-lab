# 清单又空了，这一次还该请人登记吗？

在「校样名称」里填入《春季刊》，点登记。刚才空着的位置多了一份校样。现在到「搜索校样」里输入「冬」，清单又空了。如果这时页面仍然劝你登记第一份校样，你会不会怀疑刚才那次登记没成功？

点一次「清除筛选」。春季刊重新出现。这一来一回，比单看两张空页面更能解释问题：第二次看到零条时，系统手里其实有一份稿。

## 两次空白中间发生了什么

第一次进入，登记栏就是起点。「先登记第一份校样」把读者带到旁边那个可以立即填写的字段。第二次搜不到时，登记栏依然在，但页面提示换成「没有匹配校样」，并且有清除筛选的入口。这里最便宜的恢复动作，是撤去刚才输入的条件。

反例也能登记，也能清除筛选。它只把两条提示都缩成了一个「空」。试着在这个版本重复刚才的顺序：按钮仍然能帮你找回稿件，文字却没能告诉你稿件为何消失。这个对照刚好把功能是否存在和解释是否到位分开了。

## 给“零条”多问一个问题

这个组件保留两份信息：已经登记的记录，以及按当前搜索词匹配到的记录。仅凭后者的长度，两个时刻长得完全相同。先查前者，就知道是该帮人开始工作，还是该帮人取回正在做的事。

迁移到共享工作区，还要多问一句：眼前这个人有权登记吗？对只读访客，“先登记一份”会变成走不通的建议。当前演示聚焦本页的登记和搜索；只读条件可以接着去「空状态下一步」里比较。

## 动手比较

- [`pattern/book-empty/recommended`](examples/recommended/index.html)
- [`pattern/book-empty/avoid`](examples/avoid/index.html)
- [`pattern/book-empty/comparison`](examples/comparison/index.html)

## 相关规则与源码

[Empty State 首次使用](#/knowledge/recipe/book-empty-state) · [为首次无数据建立独立路径](#/knowledge/principle/book-empty-state) · [从真实任务起步](#/knowledge/principle/book-feature-first) · [空状态下一步](#/knowledge/quality-rule/book-empty-path)

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx)

## 来源

- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 203 · local-book:refactoring-ui-book#page=219
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 204 · local-book:refactoring-ui-book#page=220
- Adam Wathan & Steve Schoger · 不要忽视空白状态 · 印刷页 205 · local-book:refactoring-ui-book#page=221
- Adam Wathan & Steve Schoger · 为默认设置充电 · 印刷页 192 · local-book:refactoring-ui-book#page=208

[原始记录与字段证据](references/sources.json)

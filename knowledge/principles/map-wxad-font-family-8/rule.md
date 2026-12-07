# 内容字体与宿主环境保持关联

嵌入编辑器用系统字体，宿主改主题后正文还锁在另一套字形，按钮和内容像来自两个应用。

## 迁移前先弄清它解决什么

让内容继承宿主字号及字体 token，再为代码、特殊字形等有明确作用的角色保留覆盖。中文、英文和数字的字宽都要核对，避免一个回退字体在窄容器里撑乱排版。

## 适用边界

平台一致会牺牲跨设备字宽完全一致，也有品牌表达取舍。

## 在样例中找这条线索

切换宿主字体并编辑正文，使用编辑器自带的加粗、撤销等工具。

- [`principle/map-wxad-font-family-8/recommended`](examples/recommended/index.html)。切换宿主字体并编辑正文，使用编辑器自带的加粗、撤销等工具。
- [`principle/map-wxad-font-family-8/avoid`](examples/avoid/index.html)。编辑表面强制使用固定等宽字体。
- [`principle/map-wxad-font-family-8/comparison`](examples/comparison/index.html)。切换宿主字体并编辑正文，使用编辑器自带的加粗、撤销等工具。 对照观察：编辑表面强制使用固定等宽字体。

## 迁移后的复验

切换宿主环境观察继承关系；字体选型另检字号与字形。

## 相关规则与源码

[组件入口](implementation/Component.jsx) · [调用示例](implementation/usage-example.jsx) · [DesignDecisions](../../shared/quality-scenarios/DesignDecisions.jsx)

## 来源

- Aragakey. · 3. 内容与 UI 强联结 · [原文位置](https://wxad.design/abc/font-family#3-%E5%86%85%E5%AE%B9%E4%B8%8E-ui-%E5%BC%BA%E8%81%94%E7%BB%93)

[原始记录与字段证据](references/sources.json)

# 网站信息架构

网站与 Demo Lab 共用一个 React 应用：根目录 `index.html` 为统一入口，`demo-lab/src/main.jsx` 为阅读、导航、检索、对照、源码和验收信息；独立示例由 `example.jsx` 渲染。避免维护两套不同步的内容入口。

首页根据 manifest 动态展示已建设单元。详情路由为 `#/knowledge/<原始 ID>`，未知种类回退原 kind。直接打开真实 HTML 示例不依赖 hash 路由。原始资料、manifest、源码与证据作为静态文件随构建输出，保证开发服务和静态产物的链接一致。
